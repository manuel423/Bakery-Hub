import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateCateringOrder } from '@workspace/api-client-react';
import { useCart } from '../context/cart-context';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import cateringImage from '@assets/generated_images/catering.jpg';
import { useTranslation } from 'react-i18next';

const formSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number is required"),
  eventType: z.string().min(2, "Event type is required"),
  eventDate: z.string().min(1, "Event date is required"),
  guestCount: z.coerce.number().min(1, "Must have at least 1 guest"),
  itemsRequested: z.string().min(2, "Please describe what you need"),
  budgetCents: z.coerce.number().optional(),
  message: z.string().optional()
});

export function Catering() {
  const { items, clearCart } = useCart();
  const { toast } = useToast();
  const createOrder = useCreateCateringOrder();
  const { t } = useTranslation();

  const defaultItemsText = items.length > 0
    ? t('catering.defaultItemsPrefix') + items.map(i => `- ${i.quantity}x ${i.menuItem.name}`).join('\n') + t('catering.defaultItemsSuffix')
    : "";

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      eventType: '',
      eventDate: '',
      guestCount: 10,
      itemsRequested: defaultItemsText,
      budgetCents: undefined,
      message: ''
    }
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    // Note: User inputs budget in dollars typically, but formSchema does not auto-convert.
    // If we wanted dollars input, we'd multiply by 100 here. Assuming form expects cents based on schema or user just types raw number.
    // Let's explicitly treat the input as Dollars in UI and convert to Cents.
    const payload = {
      ...values,
      budgetCents: values.budgetCents ? Math.round(values.budgetCents * 100) : undefined
    };

    createOrder.mutate({ data: payload }, {
      onSuccess: () => {
        toast({
          title: t('catering.successTitle'),
          description: t('catering.successBody'),
        });
        form.reset();
        clearCart();
      },
      onError: () => {
        toast({
          title: t('catering.errorTitle'),
          description: t('catering.errorBody'),
          variant: "destructive"
        });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">{t('catering.title')}</h1>
          <p className="text-lg text-muted-foreground">
            {t('catering.subtitle')}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-6xl mx-auto">
          
          {/* Info Side */}
          <div className="lg:col-span-5 space-y-8">
            <div className="rounded-2xl overflow-hidden aspect-[4/3] shadow-md border border-border">
              <img 
                src={cateringImage} 
                alt={t('catering.imageAlt')}
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="bg-secondary/50 p-6 rounded-xl border border-border">
              <h3 className="font-serif text-xl font-bold mb-4">{t('catering.howItWorks')}</h3>
              <ul className="space-y-4 text-sm text-foreground/80">
                <li className="flex gap-3">
                  <span className="font-bold text-primary">1.</span>
                  <span><strong>{t('catering.step1Title')}</strong> {t('catering.step1Desc')}</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-primary">2.</span>
                  <span><strong>{t('catering.step2Title')}</strong> {t('catering.step2Desc')}</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-primary">3.</span>
                  <span><strong>{t('catering.step3Title')}</strong> {t('catering.step3Desc')}</span>
                </li>
              </ul>
              <div className="mt-6 pt-6 border-t border-border/50 text-sm">
                <p><strong>{t('catering.noticeRequired')}</strong> {t('catering.noticeRequiredDesc')}</p>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-7 bg-card p-6 sm:p-8 rounded-2xl shadow-sm border border-border">
            <h2 className="font-serif text-2xl font-bold mb-6">{t('catering.requestQuote')}</h2>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('catering.name')}</FormLabel>
                        <FormControl>
                          <input {...field} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('catering.email')}</FormLabel>
                        <FormControl>
                          <input type="email" {...field} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('catering.phone')}</FormLabel>
                        <FormControl>
                          <input type="tel" {...field} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="eventType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('catering.eventType')}</FormLabel>
                        <FormControl>
                          <input placeholder={t('catering.eventTypePlaceholder')} {...field} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="eventDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('catering.eventDate')}</FormLabel>
                        <FormControl>
                          <input type="date" {...field} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="guestCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('catering.guestCount')}</FormLabel>
                        <FormControl>
                          <input type="number" min="1" {...field} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="itemsRequested"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('catering.itemsRequested')}</FormLabel>
                      <FormControl>
                        <textarea 
                          placeholder={t('catering.itemsRequestedPlaceholder')}
                          {...field} 
                          className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" 
                        />
                      </FormControl>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {t('catering.itemsRequestedTip')}
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="budgetCents"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('catering.budget')}</FormLabel>
                        <FormControl>
                          <input type="number" min="0" step="1" placeholder={t('catering.budgetPlaceholder')} {...field} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('catering.message')}</FormLabel>
                      <FormControl>
                        <textarea 
                          {...field} 
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full h-12 text-lg" 
                  disabled={createOrder.isPending}
                >
                  {createOrder.isPending ? t('catering.submitting') : t('catering.submit')}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
