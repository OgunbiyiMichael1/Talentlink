
import Link from 'next/link'

export const metadata = {
  title: 'About Us | TalentLink',
  description:
    'Learn about TalentLink, a professional networking and career platform connecting talent with opportunities.',
}

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-16 text-gray-900 dark:bg-[#07130F] dark:text-white">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="font-bold text-[#009B77]">
          ← Back to Home
        </Link>

        <div className="mt-12">
          <p className="font-semibold uppercase tracking-widest text-[#009B77]">
            About TalentLink
          </p>

          <h1 className="mt-4 text-4xl font-bold md:text-5xl">
            Connecting talent with opportunity.
          </h1>

          <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
            TalentLink is a professional networking and career platform
            designed to bring job seekers, professionals, and employers
            together in one place.
          </p>
        </div>

        <section className="mt-14 space-y-8">
          <div>
            <h2 className="text-2xl font-bold">Our Mission</h2>
            <p className="mt-3 leading-8 text-gray-600 dark:text-gray-300">
              Our mission is to make professional networking and career
              opportunities more accessible. We want people to showcase
              their abilities, build meaningful professional relationships,
              discover opportunities, and connect with organizations looking
              for talent.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold">What We Offer</h2>
            <ul className="mt-4 space-y-4 text-gray-600 dark:text-gray-300">
              <li>
                <strong className="text-gray-900 dark:text-white">
                  Professional Profiles:
                </strong>{' '}
                Build a professional identity and showcase your skills,
                experience, and qualifications.
              </li>
              <li>
                <strong className="text-gray-900 dark:text-white">
                  Job Opportunities:
                </strong>{' '}
                Discover available positions and apply for opportunities
                that match your career goals.
              </li>
              <li>
                <strong className="text-gray-900 dark:text-white">
                  Employer Tools:
                </strong>{' '}
                Organizations can create company profiles, publish job
                openings, and review applications.
              </li>
              <li>
                <strong className="text-gray-900 dark:text-white">
                  Professional Networking:
                </strong>{' '}
                Connect with other professionals and engage with their
                updates and posts.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-bold">Our Vision</h2>
            <p className="mt-3 leading-8 text-gray-600 dark:text-gray-300">
              We envision a professional community where talent is easier
              to discover, opportunities are easier to access, and meaningful
              professional relationships can grow.
            </p>
          </div>
        </section>

        <div className="mt-14 rounded-2xl bg-[#009B77]/10 p-8">
          <h2 className="text-2xl font-bold">Your next opportunity starts here.</h2>
          <p className="mt-3 text-gray-600 dark:text-gray-300">
            Join TalentLink and take the next step in your professional journey.
          </p>
          <Link
            href="/signup"
            className="mt-6 inline-flex rounded-lg bg-[#009B77] px-6 py-3 font-semibold text-white transition hover:bg-[#007f63]"
          >
            Get Started
          </Link>
        </div>
      </div>
    </main>
  )
}
