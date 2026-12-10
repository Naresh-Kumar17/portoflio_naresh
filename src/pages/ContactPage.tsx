import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { FileText, Mail } from 'lucide-react';
import { ScrollReveal } from '../components/ScrollReveal';
import { GithubIcon, LinkedinIcon } from '../components/SocialIcons';
import { TextReveal } from '../components/TextReveal';
import { useI18n } from '../contexts/I18nContext';
import { profile } from '../data/profile';
import './ContactPage.css';

export function ContactPage() {
  const { t } = useI18n();
  const emailSubject = encodeURIComponent('Portfolio inquiry');
  const emailBody = encodeURIComponent('Hello ' + profile.name + ',\r\n\r\n');
  const emailHref = `mailto:${profile.contact.email}?subject=${emailSubject}&body=${emailBody}`;

  return (
    <main className="page contact-page">
      <div className="container">
        <ScrollReveal variant="blur">
          <div className="section__header">
            <span className="section__label">{t('contact.title')}</span>
            <TextReveal text={t('contact.subtitle')} as="h1" className="section__title" />
            <motion.p
              className="section__subtitle"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 120, damping: 18 }}
            >
              Have a question about my projects, research interests, or collaboration opportunities? Feel free to reach out.
            </motion.p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={100} variant="slide" direction="left">
          <div className="contact-info-card card">
            <div className="contact-links">
              <a href={emailHref} className="btn btn--primary contact-email">
                <Mail size={18} aria-hidden="true" />
                {profile.contact.email}
              </a>
              <Link to="/resume" className="contact-social-btn">
                <FileText size={18} aria-hidden="true" />
                {t('nav.resume')}
              </Link>
              <a href={profile.contact.linkedin} target="_blank" rel="noopener noreferrer" className="contact-social-btn">
                <LinkedinIcon size={18} aria-hidden="true" />
                LinkedIn
              </a>
              <a href={profile.contact.github} target="_blank" rel="noopener noreferrer" className="contact-social-btn">
                <GithubIcon size={18} aria-hidden="true" />
                GitHub
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </main>
  );
}
