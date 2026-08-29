import React from 'react';
import { useNavigate } from 'react-router-dom';

const TermsOfService: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4 z-10">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
          <i className="fa-solid fa-arrow-left text-gray-700 text-lg"></i>
        </button>
        <h1 className="text-xl font-semibold text-gray-900">Terms of Service</h1>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">NexusMind Terms of Service</h2>
            <p className="text-gray-600">Last Updated: January 2026</p>
          </div>

          <div className="space-y-6 text-gray-700">
            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">1. Acceptance of Terms</h3>
              <p>By accessing or using NexusMind, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our service.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">2. Account Registration</h3>
              <p className="mb-3">To use NexusMind, you must:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Be at least 13 years of age</li>
                <li>Provide accurate and complete information</li>
                <li>Maintain the security of your account credentials</li>
                <li>Notify us immediately of unauthorized access</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">3. User Conduct</h3>
              <p className="mb-3">You agree not to:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Post harmful, illegal, or inappropriate content</li>
                <li>Harass, abuse, or threaten other users</li>
                <li>Impersonate others or provide false information</li>
                <li>Violate any applicable laws or regulations</li>
                <li>Attempt to gain unauthorized access to our systems</li>
                <li>Use the platform for commercial purposes without permission</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">4. Content Ownership</h3>
              <p className="mb-3">You retain ownership of content you create on NexusMind. However, by posting content, you grant us:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>A worldwide, non-exclusive license to use, display, and distribute your content</li>
                <li>The right to modify your content for technical purposes</li>
                <li>The ability to remove content that violates these terms</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">5. Intellectual Property</h3>
              <p>NexusMind and its original content, features, and functionality are owned by NexusMind and are protected by international copyright, trademark, and other intellectual property laws.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">6. Privacy</h3>
              <p>Your use of NexusMind is also governed by our Privacy Policy, which describes how we collect, use, and protect your personal information.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">7. Disclaimers</h3>
              <p className="mb-3">NexusMind is provided "as is" without warranties of any kind. We do not guarantee:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>The accuracy or reliability of user-generated content</li>
                <li>Uninterrupted or error-free service</li>
                <li>The security of the platform against all threats</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">8. Limitation of Liability</h3>
              <p>NexusMind shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the service.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">9. Termination</h3>
              <p className="mb-3">We reserve the right to:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Suspend or terminate your account for violations of these terms</li>
                <li>Remove content that violates our policies</li>
                <li>Discontinue the service with or without notice</li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">10. Governing Law</h3>
              <p>These terms shall be governed by the laws of the jurisdiction in which NexusMind operates, without regard to conflict of law principles.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">11. Modifications</h3>
              <p>We may modify these terms at any time. Continued use of the service after changes constitutes acceptance of the new terms.</p>
            </section>

            <section>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">12. Contact Information</h3>
              <p>For questions about these Terms of Service, please contact us at <a href="mailto:legal@nexusmind.com" className="text-blue-500 hover:underline">legal@nexusmind.com</a></p>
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

export default TermsOfService;