import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/cart-context';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '../lib/utils';
import { Link, useLocation } from 'wouter';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export function CartDrawer() {
  const { items, isDrawerOpen, setIsDrawerOpen, updateQuantity, removeItem, cartTotal } = useCart();
  const [, setLocation] = useLocation();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isDrawerOpen]);

  if (!isDrawerOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm animate-in fade-in"
        onClick={() => setIsDrawerOpen(false)}
      />
      <div className={`fixed inset-y-0 ${isRTL ? 'left-0 border-r' : 'right-0 border-l'} z-50 w-full max-w-md border-border bg-background shadow-2xl animate-in ${isRTL ? 'slide-in-from-left' : 'slide-in-from-right'} sm:max-w-sm flex flex-col`}>
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="font-serif text-xl font-bold flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            {t('cart.title')}
          </h2>
          <Button variant="ghost" size="icon" onClick={() => setIsDrawerOpen(false)}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center space-y-4 text-muted-foreground">
              <ShoppingBag className="h-12 w-12 opacity-20" />
              <p>{t('cart.empty')}</p>
              <Button variant="outline" onClick={() => setIsDrawerOpen(false)}>
                {t('cart.browseMenu')}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.menuItem.id} className="flex gap-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-secondary">
                    {item.menuItem.imageUrl ? (
                      <img 
                        src={item.menuItem.imageUrl} 
                        alt={item.menuItem.name} 
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground text-xs">{t('cart.noImage')}</div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex justify-between">
                      <h3 className="font-medium text-sm text-foreground pr-4 line-clamp-2">{item.menuItem.name}</h3>
                      <p className="font-medium text-sm">{formatCurrency(item.menuItem.priceCents * item.quantity)}</p>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-border rounded-md">
                        <button 
                          onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                          className="px-2 py-1 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 py-1 text-xs font-medium w-8 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                          className="px-2 py-1 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button 
                        onClick={() => removeItem(item.menuItem.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border p-6 bg-card">
            <div className="flex justify-between mb-4 font-medium">
              <span>{t('cart.estimatedTotal')}</span>
              <span>{formatCurrency(cartTotal)}</span>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              {t('cart.hint')}
            </p>
            <Button 
              className="w-full" 
              onClick={() => {
                setIsDrawerOpen(false);
                setLocation('/catering');
              }}
            >
              {t('cart.requestQuote')}
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
