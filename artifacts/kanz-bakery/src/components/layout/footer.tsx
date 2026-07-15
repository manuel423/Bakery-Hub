import { Link } from 'wouter';
import { MapPin, Phone, Clock, Instagram, Facebook } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link href="/" className="font-serif text-2xl font-bold text-primary tracking-tight block mb-4">
              Kanz Bakery
            </Link>
            <p className="text-muted-foreground text-sm mb-6">
              {t('footer.tagline')}
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="font-serif font-semibold text-lg mb-4">{t('footer.visitUs')}</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
                <span>{t('footer.addressLine1')}<br />{t('footer.addressLine2')}</span>
              </li>
              <li className="flex gap-2 items-center">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <span>(555) 123-4567</span>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-serif font-semibold text-lg mb-4">{t('footer.hours')}</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-2 items-start">
                <Clock className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">{t('footer.tueFri')}</p>
                  <p>{t('footer.tueFriHours')}</p>
                </div>
              </li>
              <li className="flex gap-2 items-start">
                <div className="h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium text-foreground">{t('footer.satSun')}</p>
                  <p>{t('footer.satSunHours')}</p>
                </div>
              </li>
              <li className="flex gap-2 items-start">
                <div className="h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium text-foreground">{t('footer.monday')}</p>
                  <p>{t('footer.closed')}</p>
                </div>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-serif font-semibold text-lg mb-4">{t('footer.quickLinks')}</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/menu" className="text-muted-foreground hover:text-primary transition-colors">{t('nav.menu')}</Link></li>
              <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">{t('nav.ourStory')}</Link></li>
              <li><Link href="/catering" className="text-muted-foreground hover:text-primary transition-colors">{t('nav.catering')}</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border mt-12 pt-8 text-center text-xs text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {t('footer.rights')}</p>
        </div>
      </div>
    </footer>
  );
}
