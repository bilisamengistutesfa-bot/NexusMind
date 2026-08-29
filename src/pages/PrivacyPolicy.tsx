import React from 'react';
import { useNavigate } from 'react-router-dom';

const PrivacyPolicy: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4 z-10">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
          <i className="fa-solid fa-arrow-left text-gray-700 text-lg"></i>
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Privacy Policy</h1>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">NexusMind Privacy Policy</h2>
            <p className="text-gray-600">Last Updated: January 2026</p>
          </div>

          <div className="space-y-6 text-gray-700">
            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">1. Information We Collect</h3>
              <p className="mb-3">NexusMind collects information you provide directly, including:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Account information (name, email, username, profile photo)</li>
                <li>Content you create (posts, solutions, comments)</li>
                <li>Communication data (messages, notifications)</li>
                <li>Preferences and interests selected during onboarding</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">2. How We Use Your Information</h3>
              <p className="mb-3">We use your information to:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Provide and improve our services</li>
                <li>Personalize your experience and content recommendations</li>
                <li>Enable communication between users</li>
                <li>Ensure platform security and prevent abuse</li>
                <li>Send important notifications about your account</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">3. Information Sharing</h3>
              <p className="mb-3">We do not sell your personal information. We may share information when:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Required by law or to protect our rights</li>
                <li>With service providers who assist our operations</li>
                <li>With your consent for specific purposes</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">4. Data Security</h3>
              <p>We implement industry-standard security measures to protect your information, including encryption, secure authentication, and regular security audits.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">5. Your Rights</h3>
              <p className="mb-3">You have the right to:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Access and update your personal information</li>
                <li>Delete your account and associated data</li>
                <li>Opt out of certain data collection</li>
                <li>Request a copy of your data</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">6. Third-Party Services</h3>
              <p>NexusMind uses Firebase for authentication and certain services. Their privacy policies govern their data practices. We also use analytics services to improve our platform.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">7. Children's Privacy</h3>
              <p>NexusMind is not intended for users under 13 years of age. We do not knowingly collect personal information from children.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">8. International Data Transfers</h3>
              <p>Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place to protect your data.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">9. Changes to This Policy</h3>
              <p>We may update this privacy policy from time to time. We will notify users of significant changes via email or in-app notifications.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">10. Contact Us</h3>
              <p>If you have questions about this privacy policy or our data practices, please contact us at <a href="mailto:privacy@nexusmind.com" className="text-blue-500 hover:underline">privacy@nexusmind.com</a></p>
              <p className="mt-2">Visit us at <a href="https://nexus-mind-eosin.vercel.app" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">https://nexus-mind-eosin.vercel.app</a></p>
            </section>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">© 2026 NexusMind. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;