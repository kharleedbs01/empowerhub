/**
 * EmpowerHub Seed Script
 * Run: node backend/seed.js
 * Seeds admin user + sample programs
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config({ path: './backend/.env' });

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/empowerhub');
  console.log('✅ Connected to MongoDB');
};

const UserSchema = new mongoose.Schema({
  name: String, email: String, password: String,
  role: { type: String, default: 'user' },
  phone: String, state: String, lga: String, isActive: { type: Boolean, default: true }
}, { timestamps: true });

const ProgramSchema = new mongoose.Schema({
  title: String, description: String, requirements: String, category: String,
  deadline: Date, slots: Number, location: String, duration: String, benefits: String,
  isActive: { type: Boolean, default: true }, createdBy: mongoose.Schema.Types.ObjectId
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);
const Program = mongoose.model('Program', ProgramSchema);

const seed = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Program.deleteMany({});
  console.log('🧹 Cleared existing data');

  // Create admin
  const salt = await bcrypt.genSalt(10);
  const hashedPwd = await bcrypt.hash('password123', salt);

  const admin = await User.create({
    name: 'Admin EmpowerHub',
    email: 'admin@empowerhub.gov.ng',
    password: hashedPwd,
    role: 'admin',
    phone: '08012345678',
    state: 'FCT - Abuja',
    lga: 'Municipal Area Council'
  });
  console.log('👑 Admin created: admin@empowerhub.gov.ng / password123');

  // Create sample user
  await User.create({
    name: 'Chukwuemeka Obi',
    email: 'user@example.com',
    password: hashedPwd,
    role: 'user',
    phone: '07098765432',
    state: 'Anambra',
    lga: 'Onitsha North'
  });
  console.log('👤 Sample user created: user@example.com / password123');

  // Create programs
  const deadline90 = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  const deadline60 = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
  const deadline30 = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const deadline7  = new Date(Date.now() + 7  * 24 * 60 * 60 * 1000);

  const programs = [
    {
      title: 'N-Power Youth Empowerment Program 2025',
      description: 'The N-Power program is a job creation scheme designed to address the challenge of youth unemployment. It helps accelerate Nigeria\'s development across key areas of the economy, social development and government. Selected participants will be trained and equipped with skills to create value in their communities.',
      requirements: '- Must be a Nigerian citizen aged 18–35\n- Must hold a minimum of OND or equivalent\n- Must not currently be employed in any public sector role\n- Must reside in Nigeria and available for deployment\n- Must have a valid NIN (National Identification Number)',
      category: 'Youth Empowerment',
      deadline: deadline90,
      slots: 500000,
      location: 'Nationwide (All 36 States + FCT)',
      duration: '2 Years',
      benefits: '- Monthly stipend of ₦30,000\n- Device (tablet/laptop) provided\n- Access to online and offline training\n- Certificate of completion\n- Priority consideration for permanent employment',
      isActive: true,
      createdBy: admin._id
    },
    {
      title: 'Technical Skills Acquisition Program (TSAP)',
      description: 'The Technical Skills Acquisition Program provides hands-on vocational training in high-demand technical trades. Participants will receive training from experienced industry professionals and be placed in internship positions with partner companies upon completion.',
      requirements: '- Nigerian citizen aged 16–30\n- Must have completed Junior Secondary School (JSS3) minimum\n- Physically fit and able to work in technical environments\n- Resident in Lagos, Kano, Rivers, or Kaduna State\n- Willingness to commit to the full program duration',
      category: 'Skill Acquisition',
      deadline: deadline60,
      slots: 2000,
      location: 'Lagos, Kano, Rivers, Kaduna',
      duration: '6 Months',
      benefits: '- Free training at accredited centres\n- Tools and equipment provided\n- Monthly transport allowance of ₦10,000\n- NABTEB certification\n- Job placement assistance',
      isActive: true,
      createdBy: admin._id
    },
    {
      title: 'Federal Government Graduate Internship Scheme',
      description: 'This scheme provides recent graduates with valuable work experience in federal government ministries, departments and agencies. Interns gain practical skills, professional mentorship, and a pathway to full-time public service employment.',
      requirements: '- Must be a graduate of an accredited Nigerian university\n- Must have completed NYSC\n- Age: Not more than 30 years\n- Must have graduated within the last 3 years\n- Valid NYSC discharge or exemption certificate required',
      category: 'Job Opportunity',
      deadline: deadline30,
      slots: 10000,
      location: 'Federal MDAs Nationwide',
      duration: '1 Year',
      benefits: '- Monthly allowance of ₦50,000\n- Professional development training\n- Mentorship from senior civil servants\n- Certificate of participation\n- Potential pathway to full employment',
      isActive: true,
      createdBy: admin._id
    },
    {
      title: 'Youth Entrepreneurship Support Program (YESP)',
      description: 'YESP is designed to nurture and fund young Nigerian entrepreneurs with viable business ideas. Selected participants will receive seed funding, business development training, and access to a network of experienced mentors and investors.',
      requirements: '- Nigerian citizen aged 18–40\n- Must have a registered business idea or early-stage startup\n- Ability to present a basic business plan\n- Must attend mandatory 2-week boot camp in Abuja\n- Must have a guarantor (parent, guardian, or community leader)',
      category: 'Entrepreneurship',
      deadline: deadline60,
      slots: 1000,
      location: 'Abuja (Training), Nationwide (Implementation)',
      duration: '18 Months',
      benefits: '- Seed grant of up to ₦500,000\n- Business development training\n- Access to equipment and workspace\n- Mentorship from industry leaders\n- Access to government procurement opportunities',
      isActive: true,
      createdBy: admin._id
    },
    {
      title: 'Presidential Scholarship for Agricultural Innovation',
      description: 'This scholarship supports Nigerian students and young researchers working on agricultural innovation, food security, and agribusiness. Awardees will have access to research facilities and internship placements with leading agribusiness companies.',
      requirements: '- Nigerian citizen studying Agriculture, Food Science, or related field\n- Minimum CGPA of 3.5/5.0 or Second Class Upper equivalent\n- Age: Not more than 35 years\n- Letter of recommendation from institution\n- A research proposal related to Nigerian agriculture',
      category: 'Agriculture',
      deadline: deadline7,
      slots: 200,
      location: 'Nationwide',
      duration: '2 Years',
      benefits: '- Annual scholarship of ₦600,000\n- Research grant of ₦200,000\n- Internship placement with leading agribusiness firms\n- Study equipment and materials\n- Access to government agricultural facilities',
      isActive: true,
      createdBy: admin._id
    },
    {
      title: 'Digital Skills & ICT Training Program',
      description: 'A comprehensive digital skills program designed to prepare Nigerian youth for the digital economy. Participants will be trained in web development, data analysis, digital marketing, cybersecurity, and other in-demand ICT skills by certified trainers.',
      requirements: '- Nigerian citizen aged 18–35\n- Minimum of SSCE / WAEC\n- Basic computer literacy\n- Ability to commit 8 hours/day for program duration\n- Willingness to complete assigned projects and assessments',
      category: 'Skill Acquisition',
      deadline: deadline90,
      slots: 5000,
      location: 'Lagos, Abuja, Port Harcourt, Enugu',
      duration: '3 Months',
      benefits: '- Free high-quality training\n- Laptop provided during training\n- International certifications (Google, Microsoft, AWS)\n- Job placement support\n- Access to remote work opportunities',
      isActive: true,
      createdBy: admin._id
    }
  ];

  await Program.insertMany(programs);
  console.log(`📋 ${programs.length} programs created`);

  console.log('\n🎉 Seed complete! You can now run the application.');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Admin Login:  admin@empowerhub.gov.ng / password123');
  console.log('User Login:   user@example.com / password123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  mongoose.disconnect();
};

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
