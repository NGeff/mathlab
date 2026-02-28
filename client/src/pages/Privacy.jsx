export default function Privacy() {
  return (
    <div className="page-container animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-3 tracking-tight">Privacy Policy</h1>
        <p className="text-slate-500 mb-10 font-semibold">Last updated: January 2025</p>

        <div className="prose prose-slate max-w-none">
          <div className="card p-8 md:p-10 space-y-8 shadow-xl">
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">1. Introduction</h2>
              <p className="text-slate-600 leading-relaxed">
                MathLab ("we", "our", "us") is committed to protecting your privacy. 
                This Privacy Policy explains how we collect, use, disclose, and safeguard 
                your information when you use our platform.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">2. Information We Collect</h2>
              
              <h3 className="font-bold text-slate-800 mt-4 mb-3">Personal Information</h3>
              <ul className="list-disc list-inside text-slate-600 space-y-2 leading-relaxed">
                <li>Name and email address</li>
                <li>Profile information (bio, avatar, social links)</li>
                <li>Account credentials (encrypted)</li>
                <li>Teacher verification credentials</li>
              </ul>

              <h3 className="font-bold text-slate-800 mt-4 mb-3">Usage Information</h3>
              <ul className="list-disc list-inside text-slate-600 space-y-2 leading-relaxed">
                <li>Lessons viewed and completed</li>
                <li>Interaction data (likes, enrollments)</li>
                <li>Device and browser information</li>
                <li>IP address and location data</li>
              </ul>

              <h3 className="font-bold text-slate-800 mt-4 mb-3">Content</h3>
              <ul className="list-disc list-inside text-slate-600 space-y-2 leading-relaxed">
                <li>Lessons and educational materials you create</li>
                <li>Comments and interactions</li>
                <li>Uploaded files and media</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">3. How We Use Your Information</h2>
              <ul className="list-disc list-inside text-slate-600 space-y-2 leading-relaxed">
                <li>Provide and improve our services</li>
                <li>Process teacher verification requests</li>
                <li>Personalize your learning experience</li>
                <li>Send important notifications and updates</li>
                <li>Ensure platform security and prevent fraud</li>
                <li>Analyze usage patterns to improve the platform</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">4. Information Sharing</h2>
              <p className="text-slate-600 mb-4 leading-relaxed">We may share your information with:</p>
              <ul className="list-disc list-inside text-slate-600 space-y-2 leading-relaxed">
                <li><strong className="text-slate-900">Other users:</strong> Public profile information, lessons you create</li>
                <li><strong className="text-slate-900">Service providers:</strong> Cloud hosting, media storage (Cloudinary)</li>
                <li><strong className="text-slate-900">Legal requirements:</strong> When required by law or to protect rights</li>
              </ul>
              <p className="text-slate-600 mt-4 leading-relaxed">
                We do not sell your personal information to third parties.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">5. Data Storage and Security</h2>
              <p className="text-slate-600 leading-relaxed">
                Your data is stored securely using industry-standard encryption. 
                Passwords are hashed using bcrypt. We use HTTPS for all data transmission. 
                Media files are stored on Cloudinary with secure access controls.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">6. Cookies and Tracking</h2>
              <p className="text-slate-600 leading-relaxed">
                We use essential cookies for authentication and session management. 
                We may use analytics tools to understand platform usage. 
                You can control cookie settings through your browser.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">7. Your Rights</h2>
              <p className="text-slate-600 mb-4 leading-relaxed">You have the right to:</p>
              <ul className="list-disc list-inside text-slate-600 space-y-2 leading-relaxed">
                <li>Access your personal data</li>
                <li>Correct inaccurate information</li>
                <li>Delete your account and associated data</li>
                <li>Export your data</li>
                <li>Opt-out of marketing communications</li>
                <li>Request data processing restrictions</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">8. Data Retention</h2>
              <p className="text-slate-600 leading-relaxed">
                We retain your data while your account is active. Upon account deletion, 
                we remove personal data within 30 days, except where required for legal compliance. 
                Anonymized usage data may be retained for analytics.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">9. Children's Privacy</h2>
              <p className="text-slate-600 leading-relaxed">
                MathLab is not intended for children under 13. We do not knowingly collect 
                information from children under 13. If you believe we have collected such data, 
                please contact us immediately.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">10. International Users</h2>
              <p className="text-slate-600 leading-relaxed">
                Your data may be processed in countries other than your own. 
                We ensure appropriate safeguards are in place for international data transfers 
                in compliance with applicable laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">11. Changes to This Policy</h2>
              <p className="text-slate-600 leading-relaxed">
                We may update this policy periodically. We will notify you of significant changes 
                via email or platform notification. Continued use after changes constitutes acceptance.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">12. Contact Us</h2>
              <p className="text-slate-600 leading-relaxed">
                For privacy-related inquiries, contact our Data Protection Officer at{' '}
                <a href="mailto:privacy@gldsolutions.xyz" className="link font-bold">privacy@gldsolutions.xyz</a>
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}