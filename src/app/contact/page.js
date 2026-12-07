
import Link from 'next/link'

export const metadata = {
  title: 'Contact Us | TalentLink',
  description: 'Get in touch with the TalentLink team for support and enquiries.',
}

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-16 text-gray-900 dark:bg-[#07130F] dark:text-white">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="font-bold text-[#009B77]">
          ← Back to Home
        </Link>

        <div className="mt-12">
          <p className="font-semibold uppercase tracking-widest text-[#009B77]">
            Get in Touch
          </p>

          <h1 className="mt-4 text-4xl font-bold md:text-5xl">
            We'd love to hear from you.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-600 dark:text-gray-300">
            Have a question, need assistance, or want to share feedback?
            We're interested in hearing from our community.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 p-7 dark:border-white/10">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#009B77]/10 text-[#009B77]">
              <img src="/images/email.png" alt="Email icon" aria-hidden="true" className="h-6 w-6" />
            </div>

            <h2 className="mt-5 text-xl font-bold">Email Support</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              For account assistance, enquiries, and general support.
            </p>
            <p className="mt-4 text-sm text-[#009B77]">
                <a href="mailto:mogunbiyi2010@gmail.com" className="hover:underline"><span className="font-semibold">Email us</span></a>
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 p-7 dark:border-white/10">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#009B77]/10 text-[#009B77]">
              <img
                src="/images/platform.png"
                alt="Platform icon"
                aria-hidden="true"
                className="h-6 w-6"
              />
            </div>

            <h2 className="mt-5 text-xl font-bold">Our Platform</h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Explore TalentLink, discover opportunities, and connect
              with professionals.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block font-semibold text-[#009B77] hover:underline"
            >
              Visit TalentLink →
            </Link>
          </div>
        </div>

        <div className="mt-12 rounded-2xl bg-[#009B77]/10 p-8">
          <h2 className="text-2xl font-bold">Be part of our community.</h2>
          <p className="mt-3 leading-7 text-gray-600 dark:text-gray-300">
            Whether you're looking for your next career opportunity
            or searching for exceptional talent, TalentLink is here
            to help you make professional connections.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/signup"
              className="rounded-lg bg-[#009B77] px-6 py-3 font-semibold text-white transition hover:bg-[#007f63]"
            >
              Join TalentLink
            </Link>

            <Link
              href="/jobs"
              className="rounded-lg border border-[#009B77] px-6 py-3 font-semibold text-[#009B77] transition hover:bg-[#009B77]/10"
            >
              Explore Jobs
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
