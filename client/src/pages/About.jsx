import { BookOpen, Users, Award, Target, Heart, Zap, Mail } from 'lucide-react';

export default function About() {
  const values = [
    { icon: BookOpen, title: 'Quality Education', description: 'We believe everyone deserves access to high-quality math education from verified experts.' },
    { icon: Users, title: 'Community First', description: 'Building a supportive community where students and teachers thrive together.' },
    { icon: Award, title: 'Excellence', description: 'Committed to excellence in every lesson, feature, and interaction.' },
    { icon: Target, title: 'Accessibility', description: 'Making mathematics accessible to learners of all backgrounds and levels.' },
    { icon: Heart, title: 'Passion', description: 'Driven by a genuine love for mathematics and education.' },
    { icon: Zap, title: 'Innovation', description: 'Continuously improving our platform with modern teaching methods.' },
  ];

  return (
    <div className="page-container animate-fade-in">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
          About <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">MathLab</span>
        </h1>
        <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
          MathLab is a modern educational platform connecting students with verified mathematics 
          teachers from around the world. Our mission is to make quality math education accessible to everyone.
        </p>
      </div>

      <div className="card p-8 md:p-12 mb-12 shadow-xl hover:shadow-2xl transition-all duration-300">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">Our Mission</h2>
            <p className="text-slate-600 mb-4 leading-relaxed">
              We started MathLab with a simple belief: great math education should be available to everyone, 
              regardless of location or background. By connecting passionate teachers with eager students, 
              we're building a global community of mathematics enthusiasts.
            </p>
            <p className="text-slate-600 leading-relaxed">
              Every teacher on our platform goes through a verification process to ensure quality 
              instruction. Students can choose from multiple teachers for the same topic, finding 
              the teaching style that works best for them.
            </p>
          </div>
          <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg shadow-indigo-500/30 hover:scale-105 transition-transform duration-300">
            <div className="text-4xl font-bold mb-3 tracking-tight">Our Goal</div>
            <p className="text-white/90 text-lg leading-relaxed">
              To become the world's most trusted platform for mathematics education, 
              empowering millions of students to achieve their academic goals.
            </p>
          </div>
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-8 tracking-tight">Our Values</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {values.map(({ icon: Icon, title, description }) => (
            <div key={title} className="card-hover p-6 group">
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-all duration-300">
                <Icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 rounded-2xl p-8 md:p-12 text-center shadow-xl">
        <h2 className="text-3xl font-bold text-white mb-8 tracking-tight">MathLab in Numbers</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: '10K+', label: 'Students' },
            { value: '500+', label: 'Lessons' },
            { value: '100+', label: 'Teachers' },
            { value: '50+', label: 'Subjects' },
          ].map(({ value, label }) => (
            <div key={label} className="group">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2 group-hover:scale-110 transition-transform duration-300">{value}</div>
              <div className="text-slate-400 font-semibold">{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center mt-12">
        <h2 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">Get in Touch</h2>
        <p className="text-slate-600 mb-6 leading-relaxed">
          Have questions or feedback? We'd love to hear from you.
        </p>
        <a href="mailto:contact@gldsolutions.xyz" className="btn-primary inline-flex group">
          <Mail className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          Contact Us
        </a>
      </div>
    </div>
  );
}