export default function Terms() {
  return (
    <div className="page-container animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-3 tracking-tight">Terms of Use</h1>
        <p className="text-slate-500 mb-10 font-semibold">Last updated: January 2025</p>

        <div className="prose prose-slate max-w-none">
          <div className="card p-8 md:p-10 space-y-8 shadow-xl">
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">1. Acceptance of Terms</h2>
              <p className="text-slate-600 leading-relaxed">
                By accessing and using MathLab ("the Platform"), you agree to be bound by these Terms of Use. 
                If you do not agree to these terms, please do not use our services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">2. User Accounts</h2>
              <p className="text-slate-600 mb-4 leading-relaxed">When creating an account, you agree to:</p>
              <ul className="list-disc list-inside text-slate-600 space-y-2 leading-relaxed">
                <li>Provide accurate and complete information</li>
                <li>Maintain the security of your account credentials</li>
                <li>Notify us immediately of any unauthorized access</li>
                <li>Accept responsibility for all activities under your account</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">3. User Types</h2>
              <p className="text-slate-600 mb-4 leading-relaxed">
                MathLab offers two types of user accounts:
              </p>
              <ul className="list-disc list-inside text-slate-600 space-y-2 leading-relaxed">
                <li><strong className="text-slate-900">Students:</strong> Can browse, enroll in, and learn from lessons</li>
                <li><strong className="text-slate-900">Teachers:</strong> After verification by administrators, can create and publish educational content</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">4. Teacher Verification</h2>
              <p className="text-slate-600 leading-relaxed">
                Teachers must submit credentials for verification before creating content. 
                MathLab reserves the right to approve, reject, or revoke teacher status at any time. 
                Verification does not guarantee employment or compensation.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">5. Content Guidelines</h2>
              <p className="text-slate-600 mb-4 leading-relaxed">All content must:</p>
              <ul className="list-disc list-inside text-slate-600 space-y-2 leading-relaxed">
                <li>Be original or properly licensed</li>
                <li>Be accurate and educational</li>
                <li>Not contain harmful, offensive, or illegal material</li>
                <li>Not infringe on intellectual property rights</li>
                <li>Not include spam, advertising, or promotional content</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">6. Intellectual Property</h2>
              <p className="text-slate-600 leading-relaxed">
                Teachers retain ownership of their original content. By uploading content to MathLab, 
                you grant us a non-exclusive license to display, distribute, and promote your content 
                on our platform. MathLab's logo, design, and software are our exclusive property.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">7. Prohibited Activities</h2>
              <p className="text-slate-600 mb-4 leading-relaxed">Users may not:</p>
              <ul className="list-disc list-inside text-slate-600 space-y-2 leading-relaxed">
                <li>Violate any laws or regulations</li>
                <li>Impersonate others or misrepresent affiliations</li>
                <li>Attempt to hack or disrupt the platform</li>
                <li>Scrape or collect user data without permission</li>
                <li>Share account credentials with others</li>
                <li>Use the platform for commercial purposes without authorization</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">8. Termination</h2>
              <p className="text-slate-600 leading-relaxed">
                We may suspend or terminate your account for violations of these terms, 
                suspicious activity, or at our discretion. You may delete your account at any time 
                through your profile settings.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">9. Disclaimer</h2>
              <p className="text-slate-600 leading-relaxed">
                MathLab is provided "as is" without warranties of any kind. We do not guarantee 
                the accuracy of educational content or learning outcomes. Use of the platform 
                is at your own risk.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">10. Changes to Terms</h2>
              <p className="text-slate-600 leading-relaxed">
                We may update these terms at any time. Continued use of the platform after changes 
                constitutes acceptance of the new terms. We will notify users of significant changes 
                via email or platform notification.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">11. Contact</h2>
              <p className="text-slate-600 leading-relaxed">
                For questions about these terms, contact us at{' '}
                <a href="mailto:legal@gldsolutions.xyz" className="link font-bold">legal@gldsolutions.xyz</a>
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}