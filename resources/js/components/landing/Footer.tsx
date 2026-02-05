import { Link } from "react-router-dom";
import Logo from "@/components/layout/Logo";
import { Mail, Phone, MapPin, Linkedin, Twitter, Instagram } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";

const DEFAULT_FOOTER_LINKS = {
  services: [
    { name: "Recruitment", href: "/services/recruitment" },
    { name: "Real Estate", href: "/services/real-estate" },
    { name: "Cleaning", href: "/services/cleaning" },
    { name: "Interior Design", href: "/services/interior-design" },
  ],
  support: [
    { name: "Help Center", href: "/help" },
    { name: "Contact", href: "/contact" },
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
  ],
};

const socialLinks = [
  { platform: 'linkedin', url: '#', label: 'LinkedIn' },
  { platform: 'twitter', url: '#', label: 'Twitter' },
  { platform: 'instagram', url: '#', label: 'Instagram' },
];

const SOCIAL_ICON_MAP: Record<string, any> = {
  linkedin: Linkedin,
  twitter: Twitter,
  instagram: Instagram,
};

const Footer = () => {
  const { settings } = useSettings('design');
  const footerConfig = settings.find(s => s.key === 'footer_config')?.value;
  const parsedFooter = footerConfig ? (typeof footerConfig === 'string' ? JSON.parse(footerConfig) : footerConfig) : null;

  const description = parsedFooter?.description || "Unifying essential services into one seamless platform. Recruitment, Real Estate, Cleaning, and Interior Design — all at your fingertips.";
  const email = parsedFooter?.email || "hello@a27global.com";
  const phone = parsedFooter?.phone || "+1 (234) 567-890";
  const address = parsedFooter?.address || "Global Headquarters";
  const socials = parsedFooter?.socials || socialLinks;
  const links = parsedFooter?.links || DEFAULT_FOOTER_LINKS;

  return (
    <footer className="relative border-t border-border bg-background">
      <div className="px-8 md:px-12 lg:px-16 py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-2">
            <Logo size="md" />
            <p className="text-muted-foreground mt-6 max-w-sm leading-relaxed">
              {description}
            </p>

            {/* Contact Info */}
            <div className="mt-6 space-y-3">
              <a href={`mailto:${email}`} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors">
                <Mail size={16} />
                {email}
              </a>
              <a href={`tel:${phone}`} className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors">
                <Phone size={16} />
                {phone}
              </a>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <MapPin size={16} />
                {address}
              </div>
            </div>

            {/* Social Links */}
            <div className="flex gap-4 mt-6">
              {socials.map((social: any) => {
                const Icon = SOCIAL_ICON_MAP[social.platform] || Linkedin;
                return (
                  <a
                    key={social.platform}
                    href={social.url}
                    aria-label={social.platform}
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Icon size={20} />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-foreground mb-4">Services</h4>
            <ul className="space-y-3">
              {links.services.map((link: any) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>


          {/* Support */}
          <div>
            <h4 className="font-heading font-semibold text-foreground mb-4">Support</h4>
            <ul className="space-y-3">
              {links.support.map((link: any) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} A27 Global Services. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Terms
            </Link>
            <Link to="/cookies" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
