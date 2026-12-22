/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MotionConfig } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { CredentialsSection } from './components/CredentialsSection';
import { EducationSection } from './components/EducationSection';
import { FocusSection } from './components/FocusSection';
import { HeroOrbCanvas } from './components/HeroOrbCanvas';
import { ProjectsSection } from './components/ProjectsSection';
import { Elias } from './components/ui/elias-author-hero';
import { CREDENTIAL_BOOKS, LEARNING_LETTER, PROFILE } from './data/profile';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#050405] text-[#EAE5EC]">
        <Elias
          brand={{ name: 'Lohith', href: '#top' }}
          navLinks={{
            left: [
              { label: 'Home', href: '#top', active: true },
              { label: 'About', href: '#about' },
            ],
            right: [
              { label: 'Projects', href: '#projects' },
              { label: 'Credentials', href: '#credentials' },
            ],
          }}
          navCta={{ label: 'Connect', href: '#contact' }}
          navStatus={{ label: 'AI & ML', detail: PROFILE.classYear }}
          name={{ first: 'Lohith', last: 'Raj R' }}
          intro={{
            roles: ['AI & ML', 'Gen AI', 'Python'],
            headline: ['Building intelligent', 'solutions with data', 'and curiosity.'],
            description:
              'B.E. student at Jain Institute of Technology, Davangere — exploring Generative AI, Prompt Design, and Python.',
          }}
          portrait={{
            src: PROFILE.portraitUrl,
            width: 600,
            height: 600,
            alt: 'Lohith Raj R wearing a black blazer and white shirt',
          }}
          books={CREDENTIAL_BOOKS}
          bookCard={{
            href: '#credentials',
            open: 'Open',
            close: 'Close and show the next credential',
            folio: '1',
          }}
          letter={LEARNING_LETTER}
          socialLinks={[
            { label: 'GitHub', href: PROFILE.githubUrl },
            { label: 'LinkedIn', href: PROFILE.linkedinUrl },
            { label: 'Email', href: `mailto:${PROFILE.email}` },
          ]}
          backdrop={<HeroOrbCanvas />}
        />

        <main>
          <AboutSection />
          <ProjectsSection />
          <FocusSection />
          <CredentialsSection />
          <EducationSection />
        </main>
        <ContactSection />
      </div>
    </MotionConfig>
  );
}
