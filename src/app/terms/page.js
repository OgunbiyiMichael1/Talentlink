
import Link from 'next/link'

export const metadata = {
  title: 'Terms of Service | TalentLink',
  description: 'Read the terms and conditions governing the use of TalentLink.',
}

export default function TermsPage() {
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
            Terms of Service
          </h1>
          <p className="mt-4 text-gray-500 dark:text-gray-400">
            Last updated: December 7, 2026
          </p>
        </div>

        <div className="mt-10 space-y-8 leading-8 text-gray-600 dark:text-gray-300">
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              1. Acceptance of Terms
            </h2>
            <p className="mt-3">
              By accessing or using TalentLink, you agree to these Terms
              of Service and our Privacy Policy. If you do not agree,
              you should discontinue use of the platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              2. About TalentLink
            </h2>
            <p className="mt-3">
              TalentLink is a professional networking and recruitment
              platform that enables individuals to create professional
              profiles, connect with others, discover job opportunities,
              and interact with employers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              3. User Accounts
            </h2>
            <p className="mt-3">When creating an account, you agree to:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Provide accurate and truthful information.</li>
              <li>Maintain the confidentiality of your login credentials.</li>
              <li>Keep your account information reasonably up to date.</li>
              <li>Take responsibility for activities performed through your account.</li>
              <li>Notify us if you suspect unauthorized access to your account.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              4. Candidate Responsibilities
            </h2>
            <p className="mt-3">Candidates using TalentLink agree to:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Provide truthful professional and educational information.</li>
              <li>Submit genuine applications.</li>
              <li>Upload resumes and documents they have the right to share.</li>
              <li>Communicate respectfully with employers and other users.</li>
              <li>Avoid impersonation and fraudulent activity.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              5. Employer Responsibilities
            </h2>
            <p className="mt-3">Employers using TalentLink agree to:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Provide accurate company and recruitment information.</li>
              <li>Publish genuine job opportunities.</li>
              <li>Use candidate information only for legitimate recruitment purposes.</li>
              <li>Respect candidate privacy and confidentiality.</li>
              <li>Avoid discriminatory, misleading, or fraudulent job postings.</li>
              <li>Not misuse candidate resumes or contact information.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              6. Acceptable Use
            </h2>
            <p className="mt-3">You must not:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Use TalentLink for unlawful activities.</li>
              <li>Harass, threaten, or abuse other users.</li>
              <li>Publish spam, malicious links, or misleading content.</li>
              <li>Attempt to access another user's account without permission.</li>
              <li>Interfere with the operation or security of the platform.</li>
              <li>Use the platform to distribute fraudulent job offers.</li>
              <li>Collect or misuse other users' personal information.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              7. Content and User Information
            </h2>
            <p className="mt-3">
              You retain responsibility for content you submit to TalentLink.
              You must have the necessary rights and permissions to upload
              or share that content.
            </p>
            <p className="mt-3">
              By submitting content, you grant TalentLink permission to
              host, display, and process it as reasonably necessary to
              operate the platform and provide its features, subject
              to our Privacy Policy.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              8. Job Listings and Recruitment
            </h2>
            <p className="mt-3">
              TalentLink provides tools for employers and candidates
              to interact. We do not guarantee employment, interviews,
              job placement, or the accuracy of information independently
              submitted by users.
            </p>
            <p className="mt-3">
              Candidates should independently verify job opportunities
              and employers before sharing sensitive information or
              accepting employment offers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              9. Account Suspension and Termination
            </h2>
            <p className="mt-3">
              We may restrict, suspend, or terminate accounts that violate
              these Terms, compromise platform security, or engage in
              fraudulent or harmful activities, subject to applicable law.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              10. Platform Availability
            </h2>
            <p className="mt-3">
              We aim to maintain a reliable service but do not guarantee
              uninterrupted availability. Features may be updated,
              modified, suspended, or discontinued as the platform evolves.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              11. Limitation of Liability
            </h2>
            <p className="mt-3">
              To the extent permitted by applicable law, TalentLink is
              not responsible for losses arising from user-generated
              content, interactions between users, recruitment decisions,
              fraudulent conduct by third parties, or temporary service
              interruptions.
            </p>
            <p className="mt-3">
              Nothing in these Terms excludes liability that cannot
              legally be excluded.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              12. Changes to These Terms
            </h2>
            <p className="mt-3">
              We may revise these Terms as the platform develops.
              Updated terms will be published on this page.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              13. Contact
            </h2>
            <p className="mt-3">
              If you have questions about these Terms, please contact
              the TalentLink team.
            </p>
            <Link href="/contact" className="font-semibold text-[#009B77] hover:underline">
              Contact Us →
            </Link>
          </section>
        </div>
      </div>
    </main>
  )
}
