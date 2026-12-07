
import Link from 'next/link'

export const metadata = {
  title: 'Privacy Policy | TalentLink',
  description: 'Learn how TalentLink handles and protects your personal information.',
}

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-16 text-gray-900 dark:bg-[#07130F] dark:text-white">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="font-bold text-[#009B77]">
          ← Back to Home
        </Link>

        <div className="mt-12">
          <p className="font-semibold uppercase tracking-widest text-[#009B77]">
            Legal
          </p>
          <h1 className="mt-4 text-4xl font-bold md:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-4 text-gray-500 dark:text-gray-400">
            Last updated: December 7, 2026
          </p>
        </div>

        <div className="mt-10 space-y-8 text-gray-600 dark:text-gray-300 leading-8">
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              1. Introduction
            </h2>
            <p className="mt-3">
              Welcome to TalentLink. We respect your privacy and are committed
              to handling your personal information responsibly. This policy
              explains what information may be collected, how it is used,
              and the choices available to you when using our platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              2. Information We Collect
            </h2>
            <p className="mt-3">
              Depending on how you use TalentLink, we may collect:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Account information, including your name and email address.</li>
              <li>Professional information, including skills, experience, education, and location.</li>
              <li>Profile information, including photographs and professional links.</li>
              <li>Resume and portfolio information you choose to upload.</li>
              <li>Company information provided by employers.</li>
              <li>Job applications, employment interests, and application history.</li>
              <li>Posts, comments, likes, and professional connections.</li>
              <li>Technical information necessary to operate and maintain the platform.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              3. How We Use Your Information
            </h2>
            <p className="mt-3">We may use your information to:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Create and manage your account.</li>
              <li>Display your professional profile.</li>
              <li>Allow candidates to discover and apply for jobs.</li>
              <li>Allow employers to publish jobs and review applications.</li>
              <li>Enable networking and professional interactions.</li>
              <li>Maintain platform security and prevent misuse.</li>
              <li>Improve platform functionality and user experience.</li>
              <li>Communicate important account or service information.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              4. Information Visibility
            </h2>
            <p className="mt-3">
              Some information on TalentLink is intended to be publicly
              accessible, including information displayed on public
              professional profiles, company profiles, and public posts.
            </p>
            <p className="mt-3">
              Contact information such as phone numbers, email addresses,
              and WhatsApp numbers is subject to the visibility rules
              implemented by TalentLink. Certain contact details may only
              be visible to accepted professional connections.
            </p>
            <p className="mt-3">
              Information submitted through job applications may be accessible
              to the relevant employer for recruitment purposes.
            </p>
            <p className="mt-3">
              Do not publish information you do not want other platform users
              to see.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              5. Data Storage and Third-Party Services
            </h2>
            <p className="mt-3">
              TalentLink uses third-party infrastructure, including Supabase,
              for authentication, database services, and file storage.
              Information may be processed and stored by these providers
              as necessary to deliver the platform.
            </p>
            <p className="mt-3">
              These providers operate under their own terms and privacy
              policies. We do not sell your personal information.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              6. Data Security
            </h2>
            <p className="mt-3">
              We use appropriate technical and organizational measures
              intended to protect user information against unauthorized
              access, alteration, disclosure, or destruction. However,
              no online platform can guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              7. Data Retention and Account Deletion
            </h2>
            <p className="mt-3">
              We retain information for as long as reasonably necessary
              to provide our services, comply with applicable obligations,
              resolve disputes, and protect the platform.
            </p>
            <p className="mt-3">
              You may contact us to request access to, correction of,
              or deletion of your personal information, subject to
              applicable legal requirements.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              8. Your Privacy Rights
            </h2>
            <p className="mt-3">
              Depending on applicable law, you may have rights to access,
              correct, delete, restrict, or object to certain processing
              of your personal information. You may also have the right
              to withdraw consent where processing is based on consent.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              9. Changes to This Policy
            </h2>
            <p className="mt-3">
              We may update this Privacy Policy as TalentLink develops.
              Any updated version will be published on this page with
              a revised update date.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              10. Contact
            </h2>
            <p className="mt-3">
              For privacy-related questions or requests, please contact
              the TalentLink team through our Contact Us page.
            </p>
            <Link href="/contact" className="font-semibold text-[#009B77] hover:underline">
              Contact TalentLink →
            </Link>
          </section>
        </div>
      </div>
    </main>
  )
}
