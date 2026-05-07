const dotenv = require("dotenv");
const mongoose = require("mongoose");
const User = require("./models/User");
const Event = require("./models/Event");
dotenv.config();
const userSeeds = [
  {
    firstName: "Campus",
    lastName: "Admin",
    email: "admin@campusflow.edu",
    password: "admin123",
    studentId: "CF-ADMIN-001",
    role: "admin",
    department: "Administration",
    bio: "Platform administrator"
  },
  {
    firstName: "Sample",
    lastName: "Student",
    email: "student@campusflow.edu",
    password: "student123",
    studentId: "CF-STUDENT-001",
    role: "student",
    department: "Computer Science",
    bio: "Sample student account"
  },
  {
    firstName: "Event",
    lastName: "Organizer",
    email: "organizer@campusflow.edu",
    password: "organizer123",
    studentId: "CF-ORG-001",
    role: "organizer",
    department: "Student Affairs",
    bio: "Sample organizer account"
  }
];
const buildEventSeeds = ({ adminId, organizerId }) => {
  const now = new Date();
  const day = 24 * 60 * 60 * 1000;
  return [
    {
      title: "Future of AI in Higher Education",
      description:
        "A university seminar discussing practical AI adoption in teaching, research, and campus operations.",
      category: "seminar",
      tags: ["AI", "Research", "Education"],
      startDate: new Date(now.getTime() + 7 * day),
      endDate: new Date(now.getTime() + 7 * day + 2 * 60 * 60 * 1000),
      locationName: "Main Auditorium",
      locationDetails: "Building A, Level 1",
      capacity: 120,
      waitlistEnabled: true,
      approvalStatus: "approved",
      approvedBy: adminId,
      organizer: organizerId
    },
    {
      title: "Web Dev Bootcamp: React Essentials",
      description:
        "Hands-on workshop for building responsive React applications with modern patterns and tooling.",
      category: "workshop",
      tags: ["React", "Frontend", "Hands-on"],
      startDate: new Date(now.getTime() + 10 * day),
      endDate: new Date(now.getTime() + 10 * day + 3 * 60 * 60 * 1000),
      locationName: "Innovation Lab 204",
      locationDetails: "Engineering Complex",
      capacity: 60,
      waitlistEnabled: true,
      approvalStatus: "approved",
      approvedBy: adminId,
      organizer: organizerId
    },
    {
      title: "Campus Cultural Night 2026",
      description:
        "An evening of music, dance, and performances celebrating diversity across departments.",
      category: "cultural",
      tags: ["Music", "Dance", "Community"],
      startDate: new Date(now.getTime() + 14 * day),
      endDate: new Date(now.getTime() + 14 * day + 4 * 60 * 60 * 1000),
      locationName: "Open Air Theater",
      locationDetails: "Central Campus",
      capacity: 300,
      waitlistEnabled: true,
      approvalStatus: "approved",
      approvedBy: adminId,
      organizer: organizerId
    },
    {
      title: "Inter-Department Sports Meet",
      description:
        "Friendly sports tournament featuring football, basketball, and athletics among departments.",
      category: "sports",
      tags: ["Sports", "Tournament", "Wellness"],
      startDate: new Date(now.getTime() + 18 * day),
      endDate: new Date(now.getTime() + 18 * day + 5 * 60 * 60 * 1000),
      locationName: "University Sports Ground",
      locationDetails: "North Campus",
      capacity: 220,
      waitlistEnabled: true,
      approvalStatus: "approved",
      approvedBy: adminId,
      organizer: organizerId
    },
    {
      title: "Tech Expo & Startup Showcase",
      description:
        "Showcase of student tech projects, startup demos, and networking with industry mentors.",
      category: "tech",
      tags: ["Startup", "Innovation", "Networking"],
      startDate: new Date(now.getTime() + 21 * day),
      endDate: new Date(now.getTime() + 21 * day + 4 * 60 * 60 * 1000),
      locationName: "Tech Park Hall",
      locationDetails: "Block C",
      capacity: 180,
      waitlistEnabled: true,
      approvalStatus: "approved",
      approvedBy: adminId,
      organizer: organizerId
    },
    {
      title: "Freshers Social Mixer",
      description:
        "Social gathering for new students to meet peers, clubs, and mentors in an informal setting.",
      category: "social",
      tags: ["Networking", "Freshers", "Community"],
      startDate: new Date(now.getTime() + 25 * day),
      endDate: new Date(now.getTime() + 25 * day + 3 * 60 * 60 * 1000),
      locationName: "Student Center Lounge",
      locationDetails: "Student Center, Ground Floor",
      capacity: 140,
      waitlistEnabled: true,
      approvalStatus: "approved",
      approvedBy: adminId,
      organizer: organizerId
    }
  ];
};
const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing. Set it in backend/.env");
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");
  const emails = userSeeds.map((u) => u.email);
  await User.deleteMany({ email: { $in: emails } });
  const [admin, student, organizer] = await User.create(userSeeds);
  console.log(
    `Seeded users: ${admin.email}, ${student.email}, ${organizer.email}`
  );
  const eventSeeds = buildEventSeeds({ adminId: admin._id, organizerId: organizer._id });
  const eventTitles = eventSeeds.map((e) => e.title);
  await Event.deleteMany({ title: { $in: eventTitles } });
  const createdEvents = await Event.create(eventSeeds);
  console.log(`Seeded events: ${createdEvents.length}`);
  await mongoose.disconnect();
  console.log("Seeding complete.");
};
run().catch(async (error) => {
  console.error("Seeding failed:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});