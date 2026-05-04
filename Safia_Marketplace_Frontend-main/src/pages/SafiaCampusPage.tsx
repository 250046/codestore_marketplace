import { useState } from 'react';
import Layout from '../components/Layout';
import Breadcrumb from '../components/Breadcrumb';
import {
  Calendar,
  Users,
  Trophy,
  Clock,
  MapPin,
  Lightbulb,
  Code,
  Palette,
  Briefcase,
  ChevronDown,
  ChevronUp,
  ExternalLink
} from 'lucide-react';

const hackathonTracks = [
  {
    id: 'ai-data',
    name: 'AI & Data',
    icon: <Code size={24} />,
    color: 'bg-purple-100 text-purple-600',
    description: 'Machine learning, data analysis, and AI-powered solutions for retail',
  },
  {
    id: 'retail-ops',
    name: 'RetailTech & Operations',
    icon: <Briefcase size={24} />,
    color: 'bg-blue-100 text-blue-600',
    description: 'Optimize retail operations, inventory management, and supply chain',
  },
  {
    id: 'design-ux',
    name: 'Design & UX',
    icon: <Palette size={24} />,
    color: 'bg-pink-100 text-pink-600',
    description: 'User experience, interface design, and customer journey optimization',
  },
  {
    id: 'startup-business',
    name: 'Startup & Business',
    icon: <Lightbulb size={24} />,
    color: 'bg-amber-100 text-amber-600',
    description: 'Business models, go-to-market strategies, and innovative concepts',
  },
];

const prizes = [
  {
    place: '1st Place',
    prize: '5x MacBook Air',
    color: 'from-yellow-400 to-yellow-600',
    icon: '🥇',
  },
  {
    place: '2nd Place',
    prize: '5x Tablets',
    color: 'from-gray-300 to-gray-500',
    icon: '🥈',
  },
  {
    place: '3rd Place',
    prize: '5x Smartphones',
    color: 'from-amber-600 to-amber-800',
    icon: '🥉',
  },
];

const timeline = [
  { time: 'Day 1 - Friday', event: 'Opening Ceremony & Team Formation', description: 'Registration, team matching, and problem statement reveal' },
  { time: 'Day 1 - Evening', event: 'Mentorship Sessions', description: 'Meet industry experts and get guidance on your approach' },
  { time: 'Day 2 - Saturday', event: 'Hacking Day', description: 'Full day of building, with mentor check-ins and workshops' },
  { time: 'Day 2 - Night', event: 'Overnight Hacking', description: 'Continue working with 24/7 support available' },
  { time: 'Day 3 - Sunday', event: 'Final Presentations', description: 'Pitch your solution to judges and industry leaders' },
  { time: 'Day 3 - Afternoon', event: 'Awards Ceremony', description: 'Winners announced and prizes distributed' },
];

const caseStudies = [
  {
    title: 'Codestore Marketplace',
    description: 'Build features for the next-generation B2B marketplace platform',
  },
  {
    title: 'Queue Management System',
    description: 'Innovative solutions for reducing wait times and improving customer flow',
  },
  {
    title: 'Customer Loyalty Program',
    description: 'Design engaging loyalty mechanisms that drive repeat purchases',
  },
];

const faqs = [
  {
    question: 'Who can participate?',
    answer: 'University students from all disciplines are welcome. Teams of 4-5 members with diverse skills (developers, designers, business minds) are encouraged.',
  },
  {
    question: 'Do I need a team?',
    answer: 'Yes, you must register as a team of 4-5 members. Form your team before applying - we recommend including members with diverse skills (developers, designers, business minds).',
  },
  {
    question: 'What should I bring?',
    answer: 'Bring your laptop, charger, and enthusiasm! We provide food, drinks, workspace, and all the mentorship you need.',
  },
  {
    question: 'Is there a registration fee?',
    answer: 'No, participation is completely free. We cover all expenses including food and accommodation during the event.',
  },
];

export default function SafiaCampusPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showRegistration, setShowRegistration] = useState(false);

  // Registration is not yet open
  const registrationOpen = false;

  return (
    <Layout currentPath="/campus">
      <div className="space-y-12">
        <Breadcrumb items={[{ label: 'Codestore Campus' }]} />

        {/* Hero Section */}
        <section className="relative rounded-2xl overflow-hidden h-[400px]">
          <img
            src="/Photo/hackathon.png"
            alt="Codestore Campus Hackathon"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent"></div>
          <div className="relative h-full flex flex-col justify-center px-8 md:px-12">
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-3 max-w-xl">
              Codestore Campus Hackathon 2026
            </h1>
            <p className="text-lg md:text-xl text-gray-200 mb-6 max-w-lg">
              3 days of innovation, collaboration, and building the future of retail technology
            </p>
            {registrationOpen ? (
              <button
                onClick={() => setShowRegistration(true)}
                className="w-fit px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                Apply Now
              </button>
            ) : (
              <button
                disabled
                className="w-fit px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg opacity-90 cursor-default"
              >
                Registration Opens Soon
              </button>
            )}
          </div>
        </section>

        {/* Quick Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-6 border border-gray-100 text-center">
            <Calendar className="w-8 h-8 text-blue-600 mx-auto mb-3" />
            <div className="text-2xl font-bold text-gray-900">3 Days</div>
            <div className="text-gray-600 text-sm">Friday - Sunday</div>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100 text-center">
            <Users className="w-8 h-8 text-blue-600 mx-auto mb-3" />
            <div className="text-2xl font-bold text-gray-900">160-200</div>
            <div className="text-gray-600 text-sm">Participants</div>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100 text-center">
            <Trophy className="w-8 h-8 text-blue-600 mx-auto mb-3" />
            <div className="text-2xl font-bold text-gray-900">15+</div>
            <div className="text-gray-600 text-sm">Amazing Prizes</div>
          </div>
          <div className="bg-white rounded-xl p-6 border border-gray-100 text-center">
            <MapPin className="w-8 h-8 text-blue-600 mx-auto mb-3" />
            <div className="text-2xl font-bold text-gray-900">Tashkent</div>
            <div className="text-gray-600 text-sm">Uzbekistan</div>
          </div>
        </section>

        {/* Tracks Section */}
        <section id="details" className="scroll-mt-20">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Hackathon Tracks</h2>
            <p className="text-gray-600">Choose your area of expertise and make an impact</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {hackathonTracks.map((track) => (
              <div
                key={track.id}
                className="bg-white rounded-xl p-6 border border-gray-100 hover:shadow-lg transition-shadow"
              >
                <div className={`w-12 h-12 rounded-xl ${track.color} flex items-center justify-center mb-4`}>
                  {track.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{track.name}</h3>
                <p className="text-gray-600 text-sm">{track.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Prizes Section */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Prizes</h2>
            <p className="text-gray-600">Compete for amazing rewards</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {prizes.map((prize, index) => (
              <div
                key={index}
                className={`relative rounded-xl overflow-hidden ${index === 0 ? 'md:-mt-4 md:mb-4' : ''}`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${prize.color} opacity-10`}></div>
                <div className="relative bg-white rounded-xl p-8 border border-gray-100 text-center">
                  <div className="text-5xl mb-4">{prize.icon}</div>
                  <div className="text-xl font-bold text-gray-900 mb-2">{prize.place}</div>
                  <div className="text-lg text-gray-700">{prize.prize}</div>
                  <div className="text-sm text-gray-500 mt-2">Per team member</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Timeline Section */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Event Timeline</h2>
            <p className="text-gray-600">Three days of innovation and collaboration</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            {timeline.map((item, index) => (
              <div
                key={index}
                className={`flex items-start p-6 ${index !== timeline.length - 1 ? 'border-b border-gray-100' : ''}`}
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-4">
                  <Clock size={16} />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-blue-600 mb-1">{item.time}</div>
                  <div className="font-bold text-gray-900">{item.event}</div>
                  <div className="text-gray-600 text-sm mt-1">{item.description}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Case Studies Section */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Challenge Areas</h2>
            <p className="text-gray-600">Real problems from Codestore's business operations</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {caseStudies.map((study, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200"
              >
                <div className="text-sm font-medium text-blue-600 mb-2">Case Study #{index + 1}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{study.title}</h3>
                <p className="text-gray-600 text-sm">{study.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Frequently Asked Questions</h2>
            <p className="text-gray-600">Everything you need to know</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            {faqs.map((faq, index) => (
              <div key={index} className={index !== faqs.length - 1 ? 'border-b border-gray-100' : ''}>
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 transition-colors"
                >
                  <span className="font-semibold text-gray-900">{faq.question}</span>
                  {openFaq === index ? (
                    <ChevronUp className="text-gray-400 flex-shrink-0" size={20} />
                  ) : (
                    <ChevronDown className="text-gray-400 flex-shrink-0" size={20} />
                  )}
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-6 text-gray-600">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-12 text-white text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Build the Future?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join 200 ambitious students for an unforgettable weekend of innovation, mentorship, and prizes.
          </p>
          {registrationOpen ? (
            <button
              onClick={() => setShowRegistration(true)}
              className="inline-flex items-center px-8 py-4 bg-white text-blue-600 font-bold rounded-xl hover:bg-gray-100 transition-all transform hover:scale-105"
            >
              Apply Now
              <ExternalLink size={20} className="ml-2" />
            </button>
          ) : (
            <div className="inline-block px-8 py-4 bg-white/20 backdrop-blur-sm text-white font-bold rounded-xl border-2 border-white/30">
              Registration Opens Soon
            </div>
          )}
        </section>

        {/* Registration Modal */}
        {showRegistration && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Register for Hackathon</h3>
                <button
                  onClick={() => setShowRegistration(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronDown size={24} className="rotate-45" />
                </button>
              </div>
              <div className="p-6">
                <div className="bg-gray-100 rounded-xl p-8 text-center">
                  <p className="text-gray-600 mb-4">
                    Registration form will be embedded here when available.
                  </p>
                  <p className="text-sm text-gray-500">
                    Google Form integration coming soon...
                  </p>
                </div>
                {/* When Google Form is ready, replace the above with:
                <iframe
                  src="YOUR_GOOGLE_FORM_EMBED_URL"
                  width="100%"
                  height="600"
                  frameBorder="0"
                  marginHeight={0}
                  marginWidth={0}
                  className="rounded-lg"
                >
                  Loading...
                </iframe>
                */}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
