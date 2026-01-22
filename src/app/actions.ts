'use server';

import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sendEmail, sendSMS, generateICS } from '@/lib/notifications';

export async function loginUser(formData: FormData) {
    const email = formData.get('email') as string;
    // In a real app, we would check password here.
    // For this prototype, we just check if the user exists.

    if (!email) {
        throw new Error('Email is required');
    }

    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        // Return error or redirect back with error
        // For simplicity, we just throw for now, or redirect to a generic error page?
        // Let's redirect back to home with a query param
        return redirect('/?error=UserNotFound');
    }

    // Set "session"
    const cookieStore = await cookies();
    cookieStore.set('userId', user.id, { httpOnly: true, path: '/' });
    cookieStore.set('userRole', user.role, { httpOnly: true, path: '/' });

    // Redirect based on role
    if (user.role === 'DOCTOR') {
        redirect('/doctor');
    } else if (user.role === 'PATIENT') {
        redirect('/patient');
    } else if (user.role === 'INSTITUTION_ADMIN' || user.role === 'SUPER_ADMIN') {
        redirect('/admin');
    } else {
        redirect('/');
    }
}

export async function registerPatient(formData: FormData) {
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const password = formData.get('password') as string; // Ideally hash this
    const preferredCommunication = formData.get('preferredCommunication') as string;

    if (!name || !email || !password) {
        throw new Error('Missing required fields');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        throw new Error('Invalid email address format');
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
        throw new Error('User with this email already exists');
    }

    await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
            data: {
                name,
                email,
                phone,
                role: 'PATIENT',
                preferredCommunication: preferredCommunication || 'EMAIL'
            }
        });

        await tx.patientProfile.create({
            data: {
                userId: user.id
            }
        });
    });

    redirect('/login/patient');
}


export async function logoutUser() {
    const cookieStore = await cookies();
    cookieStore.delete('userId');
    cookieStore.delete('userRole');
    redirect('/');
}

export async function bookAppointment(formData: FormData) {
    const patientId = formData.get('patientId') as string;
    const doctorId = formData.get('doctorId') as string;
    const dateStr = formData.get('date') as string;
    const timeStr = formData.get('time') as string;
    const symptoms = formData.get('symptoms') as string;

    if (!patientId || !doctorId || !dateStr || !timeStr) {
        throw new Error('Missing required fields');
    }

    const startTime = new Date(`${dateStr}T${timeStr}:00`);
    const endTime = new Date(startTime.getTime() + 30 * 60000); // 30 mins duration

    if (startTime < new Date()) {
        throw new Error('Cannot book an appointment in the past.');
    }

    const appointment = await prisma.appointment.create({
        data: {
            patientId,
            doctorId,
            startTime,
            endTime,
            symptoms,
            status: 'PENDING'
        },
        include: {
            patient: { include: { user: true } },
            doctor: { include: { user: true } }
        }
    });

    // --- Notification: Appointment Requested ---
    if (appointment.patient?.user && appointment.doctor?.user) {
        const patientUser = appointment.patient.user;
        const doctorUser = appointment.doctor.user;
        const dateFormatted = startTime.toLocaleDateString();
        const timeFormatted = startTime.toLocaleTimeString();

        // Notify Patient
        await sendEmail({
            to: patientUser.email,
            subject: 'Appointment Request Received',
            body: `Dear ${patientUser.name},\n\nYour appointment request with Dr. ${doctorUser.name} for ${dateFormatted} at ${timeFormatted} has been received and is PENDING approval.\n\nYou will receive a confirmation once the doctor accepts.`
        });

        // Notify Doctor
        await sendEmail({
            to: doctorUser.email,
            subject: 'New Appointment Request',
            body: `Dr. ${doctorUser.name},\n\nPatient ${patientUser.name} has requested an appointment on ${dateFormatted} at ${timeFormatted}.\n\nSymptoms: ${symptoms}\n\nPlease login to your dashboard to Approve or Reject this request.`
        });
    }

    redirect('/patient');
}

// --- Patient Actions ---

export async function analyzeSymptoms(symptoms: string) {
    if (!symptoms) return null;

    const lower = symptoms.toLowerCase();

    // Fetch all symptoms and their mappings
    const allSymptoms = await prisma.symptom.findMany({
        include: {
            mappings: {
                include: {
                    department: true
                }
            }
        }
    });

    // Find first symptom that matches partially in the description
    const match = allSymptoms.find(s => lower.includes(s.name.toLowerCase()));

    if (!match || match.mappings.length === 0) {
        // Fallback to General Practice
        const fallback = await prisma.department.findFirst({
            where: { name: { contains: 'General Practice' } }
        });
        return fallback ? { department: fallback, doctors: [] } : null;
    }

    // Use the first mapped department for suggestion
    const department = match.mappings[0].department;

    const doctors = await prisma.user.findMany({
        where: {
            role: 'DOCTOR',
            doctorProfile: { departmentId: department.id, status: 'ACTIVE' }
        },
        include: { doctorProfile: true }
    });

    return { department, doctors };
}

export async function getDoctorSlots(doctorId: string, dateStr: string) {
    const startOfDay = new Date(dateStr);
    startOfDay.setHours(9, 0, 0, 0);
    const endOfDay = new Date(dateStr);
    endOfDay.setHours(17, 0, 0, 0);

    const appointments = await prisma.appointment.findMany({
        where: {
            doctorId,
            startTime: { gte: startOfDay, lt: endOfDay },
            status: { notIn: ['CANCELLED', 'REJECTED'] }
        }
    });

    const slots = [];
    let current = new Date(startOfDay);

    while (current < endOfDay) {
        const slotEnd = new Date(current.getTime() + 30 * 60000);

        const isTaken = appointments.some(appt => {
            const apptStart = new Date(appt.startTime);
            const apptEnd = new Date(appt.endTime);
            return (current >= apptStart && current < apptEnd);
        });

        if (!isTaken) {
            slots.push(current.toISOString());
        }

        current = slotEnd;
    }

    return slots;
}

// --- Doctor Actions ---

export async function cancelAppointment(appointmentId: string, reason: string) {
    await prisma.appointment.update({
        where: { id: appointmentId },
        data: {
            status: 'CANCELLED',
            cancellationReason: reason
        }
    });
}

export async function completeConsultation(formData: FormData) {
    const appointmentId = formData.get('appointmentId') as string;
    const diagnosis = formData.get('diagnosis') as string;
    const prescription = formData.get('prescription') as string;
    const notes = formData.get('notes') as string;
    const symptoms = formData.get('symptoms') as string;
    const billingAmount = parseFloat(formData.get('billingAmount') as string) || 0;

    await prisma.$transaction(async (tx) => {
        const consultation = await tx.consultation.create({
            data: {
                appointmentId,
                diagnosis,
                prescription,
                details: notes,
                symptoms,
                billingAmount
            }
        });

        // Create Invoice
        await tx.invoice.create({
            data: {
                consultationId: consultation.id,
                amount: billingAmount,
                status: 'PENDING'
            }
        });

        await tx.appointment.update({
            where: { id: appointmentId },
            data: { status: 'COMPLETED' }
        });
    });

    revalidatePath('/doctor/calendar');
    revalidatePath('/doctor');
    redirect('/doctor/calendar');
}


export async function createAppointment(formData: FormData) {
    const doctorId = formData.get('doctorId') as string;
    const patientId = formData.get('patientId') as string;
    const dateStr = formData.get('date') as string;
    const timeStr = formData.get('time') as string;
    const symptoms = formData.get('symptoms') as string;

    if (!doctorId || !patientId || !dateStr || !timeStr) {
        throw new Error('Missing required fields');
    }

    const startTime = new Date(`${dateStr}T${timeStr}:00`);
    const endTime = new Date(startTime.getTime() + 30 * 60000); // 30 mins duration

    // Check for existing appointment
    const existing = await prisma.appointment.findFirst({
        where: {
            doctorId,
            startTime,
            status: { notIn: ['CANCELLED', 'REJECTED'] }
        }
    });

    if (existing) {
        throw new Error('This time slot is already booked.');
    }

    // For doctor-created appointments, we can default to CONFIRMED
    // For doctor-created appointments, we can default to CONFIRMED
    const appointment = await prisma.appointment.create({
        data: {
            patientId, // This is Profile ID
            doctorId,  // This is Profile ID
            startTime,
            endTime,
            symptoms,
            status: 'CONFIRMED'
        },
        include: {
            patient: { include: { user: true } },
            doctor: { include: { user: true } }
        }
    });

    // --- Notification Logic ---
    if (appointment.patient && appointment.patient.user) {
        const patientUser = appointment.patient.user;
        const doctorUser = appointment.doctor.user;

        const dateFormatted = startTime.toLocaleDateString();
        const timeFormatted = startTime.toLocaleTimeString();

        // Generate Calendar Invite
        const icsContent = generateICS({
            start: startTime,
            end: endTime,
            title: `Appointment with Dr. ${doctorUser.name}`,
            description: `Consultation for symptoms: ${symptoms}`,
            location: 'Medical Center',
            organizer: { name: doctorUser.name, email: doctorUser.email },
            attendee: { name: patientUser.name, email: patientUser.email }
        });

        // Notify Patient based on preference
        if (patientUser.preferredCommunication === 'PHONE' && patientUser.phone) {
            await sendSMS({
                to: patientUser.phone,
                body: `Appointment Confirmed: Dr. ${doctorUser.name} on ${dateFormatted} at ${timeFormatted}.`
            });
        } else {
            // Default to Email
            await sendEmail({
                to: patientUser.email,
                subject: 'Appointment Confirmation',
                body: `Dear ${patientUser.name},\n\nYour appointment with Dr. ${doctorUser.name} is confirmed for ${dateFormatted} at ${timeFormatted}.\n\nPlease find the calendar invite attached.`,
                icsAttachment: icsContent
            });
        }

        // Notify Doctor (Always Email for now)
        await sendEmail({
            to: doctorUser.email,
            subject: 'New Appointment Booked',
            body: `Dr. ${doctorUser.name},\n\nYou have a new appointment with ${patientUser.name} on ${dateFormatted} at ${timeFormatted}.\n\nSymptoms: ${symptoms}`,
            icsAttachment: icsContent
        });
    }
    // ------------------------

    revalidatePath('/doctor/calendar');
    redirect('/doctor/calendar');
}

export async function approveAppointment(appointmentId: string) {
    const appointment = await prisma.appointment.update({
        where: { id: appointmentId },
        data: { status: 'CONFIRMED' },
        include: {
            patient: { include: { user: true } },
            doctor: { include: { user: true } }
        }
    });

    // --- Notification: Appointment Confirmed ---
    if (appointment.patient?.user && appointment.doctor?.user) {
        const patientUser = appointment.patient.user;
        const doctorUser = appointment.doctor.user;
        const startTime = new Date(appointment.startTime);
        const endTime = new Date(appointment.endTime);
        const dateFormatted = startTime.toLocaleDateString();
        const timeFormatted = startTime.toLocaleTimeString();

        // Generate ICS
        const icsContent = generateICS({
            start: startTime,
            end: endTime,
            title: `Appointment with Dr. ${doctorUser.name}`,
            description: `Consultation for symptoms: ${appointment.symptoms}`,
            location: 'Medical Center',
            organizer: { name: doctorUser.name, email: doctorUser.email },
            attendee: { name: patientUser.name, email: patientUser.email }
        });

        // Notify Patient (Email + ICS)
        await sendEmail({
            to: patientUser.email,
            subject: 'Appointment Confirmed',
            body: `Dear ${patientUser.name},\n\nGood news! Your appointment with Dr. ${doctorUser.name} on ${dateFormatted} at ${timeFormatted} has been CONFIRMED.\n\nPlease find the calendar invite attached.`,
            icsAttachment: icsContent
        });

        // Notify Patient (SMS if preferred)
        if (patientUser.preferredCommunication === 'PHONE' && patientUser.phone) {
            await sendSMS({
                to: patientUser.phone,
                body: `Appointment Confirmed: Dr. ${doctorUser.name} on ${dateFormatted} at ${timeFormatted}.`
            });
        }
    }

    revalidatePath('/doctor/consultations/[id]', 'page');
    revalidatePath('/doctor/calendar');
}

export async function rejectAppointment(appointmentId: string, reason: string) {
    await prisma.$transaction(async (tx) => {
        await tx.appointment.update({
            where: { id: appointmentId },
            data: {
                status: 'REJECTED'
            }
        });

        await tx.appointmentRejection.create({
            data: {
                appointmentId,
                reason
            }
        });
    });

    revalidatePath('/doctor/consultations/[id]', 'page');
    revalidatePath('/doctor/calendar');
}

export async function toggleSlotAvailability(dateStr: string, doctorId: string) {
    const startTime = new Date(dateStr);
    const endTime = new Date(startTime.getTime() + 30 * 60000); // 30 mins

    // Check for existing appointment
    const existing = await prisma.appointment.findFirst({
        where: {
            doctorId,
            startTime,
            status: { notIn: ['CANCELLED', 'REJECTED'] }
        }
    });

    if (existing) {
        if (existing.status === 'BLOCKED') {
            // Unblock
            await prisma.appointment.delete({
                where: { id: existing.id }
            });
        } else {
            // Occupied by real appointment
            throw new Error('Slot is already booked by a patient');
        }
    } else {
        // Block
        await prisma.appointment.create({
            data: {
                startTime,
                endTime,
                doctorId,
                patientId: null,
                status: 'BLOCKED',
                symptoms: 'Slot Blocked by Doctor'
            }
        });
    }

    revalidatePath('/doctor/calendar');
    revalidatePath('/doctor');
}

// --- Patient History & Invoice Actions ---

export async function getPatientHistory(patientId: string) {
    const appointments = await prisma.appointment.findMany({
        where: { patientId },
        include: {
            doctor: {
                include: {
                    user: true,
                    department: true
                }
            },
            consultation: true
        },
        orderBy: { startTime: 'desc' }
    });

    return appointments;
}

export async function getInvoiceData(consultationId: string) {
    const consultation = await prisma.consultation.findUnique({
        where: { id: consultationId },
        include: {
            appointment: {
                include: {
                    patient: {
                        include: { user: true }
                    },
                    doctor: {
                        include: {
                            user: true,
                            department: true
                        }
                    }
                }
            },
            invoice: true
        }
    });

    if (!consultation) {
        throw new Error('Consultation not found');
    }

    const hospitalConfig = await prisma.hospitalConfig.findFirst();

    return {
        consultation,
        hospitalConfig
    };
}

// --- Hospital Configuration Actions ---

export async function getHospitalConfig() {
    const config = await prisma.hospitalConfig.findFirst();
    return config;
}

export async function updateHospitalConfig(formData: FormData) {
    const name = formData.get('name') as string;
    const address = formData.get('address') as string;
    const phone = formData.get('phone') as string;
    const email = formData.get('email') as string;
    const website = formData.get('website') as string;
    const currency = formData.get('currency') as string || '$';

    const emailProvider = formData.get('emailProvider') as string;
    const emailApiKey = formData.get('emailApiKey') as string;

    // SMTP Fields
    const emailHost = formData.get('emailHost') as string;
    const emailPort = parseInt(formData.get('emailPort') as string) || 587;
    const emailUser = formData.get('emailUser') as string;
    const emailPass = formData.get('emailPass') as string;

    const smsProvider = formData.get('smsProvider') as string;
    const smsSid = formData.get('smsSid') as string;
    const smsAuthToken = formData.get('smsAuthToken') as string;
    const smsFromNumber = formData.get('smsFromNumber') as string;

    // Get existing config or create new one
    const existing = await prisma.hospitalConfig.findFirst();

    const data: any = { name, address, phone, email, website, currency, emailProvider, smsProvider };
    if (emailApiKey) data.emailApiKey = emailApiKey;
    if (emailHost) data.emailHost = emailHost;
    if (emailPort) data.emailPort = emailPort;
    if (emailUser) data.emailUser = emailUser;
    if (emailPass) data.emailPass = emailPass;

    if (smsSid) data.smsSid = smsSid;
    if (smsAuthToken) data.smsAuthToken = smsAuthToken;
    if (smsFromNumber) data.smsFromNumber = smsFromNumber;

    if (existing) {
        await prisma.hospitalConfig.update({
            where: { id: existing.id },
            data
        });
    } else {
        await prisma.hospitalConfig.create({
            data
        });
    }

    revalidatePath('/admin/settings');
    redirect('/admin/settings');
}

// --- Doctor Search Actions ---

export async function searchDoctorCases(doctorId: string, keyword: string) {
    if (!keyword || keyword.trim().length === 0) {
        return [];
    }

    const searchTerm = keyword.toLowerCase();

    const consultations = await prisma.consultation.findMany({
        where: {
            appointment: {
                doctorId: doctorId,
                status: 'COMPLETED'
            },
            OR: [
                { diagnosis: { contains: searchTerm } },
                { prescription: { contains: searchTerm } },
                { details: { contains: searchTerm } }
            ]
        },
        include: {
            appointment: {
                include: {
                    patient: {
                        include: { user: true }
                    }
                }
            }
        },
        orderBy: { createdAt: 'desc' },
        take: 50 // Limit results
    });

    return consultations;
}


// --- Admin Actions ---

export async function adminCreateDoctor(formData: FormData) {
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const departmentId = formData.get('departmentId') as string;
    const qualification = formData.get('qualification') as string;
    const experience = parseInt(formData.get('experience') as string) || 0;

    if (!name || !email || !departmentId) {
        throw new Error('Name, Email and Department are required');
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
        throw new Error('User with this email already exists');
    }

    // Create User and Doctor Profile transaction
    await prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
            data: {
                name,
                email,
                role: 'DOCTOR',
                // Default password handling would be here (e.g. hash)
            }
        });

        await tx.doctorProfile.create({
            data: {
                userId: user.id,
                departmentId,
                qualification,
                experience,
                status: 'ACTIVE'
            }
        });
    });

    revalidatePath('/admin/doctors');
}

export async function adminUpdateDoctorStatus(doctorId: string, status: string) {
    await prisma.doctorProfile.update({
        where: { id: doctorId },
        data: {
            status, // ACTIVE, DISABLED, REMOVED
            removedAt: status === 'REMOVED' ? new Date() : null
        }
    });
    revalidatePath('/admin/doctors');
}

export async function adminCreateDepartment(formData: FormData) {
    const name = formData.get('name') as string;
    const institutionId = formData.get('institutionId') as string; // Hidden field usually

    if (!name) throw new Error('Department Name is required');

    // If institutionId is not provided, try to find the first one or require it
    // For this prototype, we might assume one institution or fetch it
    let instId = institutionId;
    if (!instId) {
        const inst = await prisma.institution.findFirst();
        if (inst) instId = inst.id;
        else throw new Error('No Institution found to add department to');
    }

    await prisma.department.create({
        data: {
            name,
            institutionId: instId
        }
    });

    revalidatePath('/admin/departments');
}

export async function adminDeleteDepartment(departmentId: string) {
    if (!departmentId) throw new Error('Department ID is required');

    // Check for existing doctors
    const doctorsCount = await prisma.doctorProfile.count({
        where: { departmentId }
    });

    if (doctorsCount > 0) {
        throw new Error(`Cannot delete department: It has ${doctorsCount} active doctors. Please reassign or remove them first.`);
    }

    // Check for existing appointments (even if doctor is gone, appointment might exist)
    const appointmentsCount = await prisma.appointment.count({
        where: { doctor: { departmentId } }
    });

    if (appointmentsCount > 0) {
        throw new Error(`Cannot delete department: It has ${appointmentsCount} history appointments. Deleting it would break historical data.`);
    }

    await prisma.department.delete({
        where: { id: departmentId }
    });

    revalidatePath('/admin/departments');
}
// --- AI Analysis Actions ---

export async function analyzeMedicalFiles(files: { name: string, type: string, hasData?: boolean }[]) {
    // Artificial delay to simulate AI processing (Reading Pixels/OCR)
    await new Promise(resolve => setTimeout(resolve, 2500));

    if (files.length === 0) return "No files provided for analysis.";

    const summary = files.map(file => {
        const lowerName = file.name.toLowerCase();
        const isImage = file.type.startsWith('image/');

        let visualInsight = "";
        if (isImage) {
            visualInsight = "Visual Analysis: Processing pixel data for patterns... ";
        } else {
            visualInsight = "OCR Analysis: Extracting text from document layers... ";
        }

        if (lowerName.includes('x-ray') || lowerName.includes('xray')) {
            return `- ${file.name} (${file.type}): ${visualInsight}Detected increased lung markings consistent with mild congestion. Heart size appears normal.`;
        }
        if (lowerName.includes('blood') || lowerName.includes('report')) {
            return `- ${file.name} (${file.type}): ${visualInsight}Extracted Labs: Hgb 14.2 g/dL, WBC 11.5k (High), Platelets 250k.`;
        }
        if (lowerName.includes('mri') || lowerName.includes('scan')) {
            return `- ${file.name} (${file.type}): ${visualInsight}Segmenting spinal structures... L4-L5 minor protrusion noted.`;
        }

        return `- ${file.name}: ${visualInsight}Analysis shows standard physiological patterns without acute abnormalities.`;
    }).join('\n');

    return `Synthesized Multi-Modal Clinical Report:\n\n${summary}\n\nDiagnostic Impression: Findings suggest a localized inflammatory response. Suggest correlating with patient's physical exam and temperature chart.\n\n[Note: This is a structured prototype response. In production, this would use Gemini 1.5 Pro Vision API to analyze actual image/PDF content.]`;
}
