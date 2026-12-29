import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import * as z from 'zod';
import { site } from '@/config/site';
import type { Member } from '@/features/account';
import { ApiError } from '@/shared/api/errors';
import { formatMoney } from '@/shared/lib/money';
import { leaveTo } from '@/shared/lib/leaveTo';
import { mobileInputSchema } from '@/shared/lib/phone';
import { useAppForm } from '@/shared/lib/useAppForm';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Field } from '@/shared/ui/Field';
import { FormFailure } from '@/shared/ui/FormFailure';
import { PageTitle } from '@/shared/ui/PageTitle';
import { useGiveBackSeats, useStartPayment } from '../../api/bookingQueries';
import { createKeyKeeper, useCheckout } from '../../model/checkout';
import { contactSchema } from '../../model/schemas';
import { tellAboutSeats } from '../../model/seatNotice';
import { useBookingBar } from '../flow/barContent';
import { useBookingFlow } from '../flow/bookingFlow';
import { useCurrentQuote } from '../flow/useCurrentQuote';
import { PointsField, PromoField, SignInHint } from './QuoteExtras';
import { QuoteProblem } from './QuoteProblem';

const FORM_ID = 'payment';
const formSchema = contactSchema.extend({
  mobile: mobileInputSchema,
  agree: z.boolean().refine((agreed) => agreed),
});

/** The server names a field "contact.email". The form calls it "email". */
function withFormNames(error: unknown): unknown {
  if (!(error instanceof ApiError)) return error;
  const fieldErrors = Object.fromEntries(
    Object.entries(error.fieldErrors).map(([name, text]) => [name.replace(/^contact\./, ''), text]),
  );
  const { status, code, message, requestId } = error;
  return new ApiError({ status, code, message, requestId, fieldErrors });
}

/** Who is coming, what it costs, and the way to the payment provider. */
export function PaymentForm({ member }: { member: Member | null }) {
  const { t } = useTranslation(['booking', 'common']);
  const flow = useBookingFlow();
  const { showtime, draft, hold, recheckHold } = flow;
  const { input, quote, error, isCurrent, retry } = useCurrentQuote(flow);
  const payment = useStartPayment(showtime.id);
  const giveBack = useGiveBackSeats(showtime.id);
  const [keeper] = useState(() => createKeyKeeper());
  const [isLeaving, setIsLeaving] = useState(false);

  // The browser can bring this page back as it was, after "Back" on the provider's page.
  useEffect(() => {
    const comeBack = (event: PageTransitionEvent) => {
      if (event.persisted) setIsLeaving(false);
    };
    window.addEventListener('pageshow', comeBack);
    return () => window.removeEventListener('pageshow', comeBack);
  }, []);

  const refuse = (problem: unknown) => {
    const code = problem instanceof ApiError ? problem.code : undefined;
    if (code === 'PAYMENT_FAILED') keeper.forget();
    if (code === 'SEAT_TAKEN' && hold) {
      tellAboutSeats({ kind: 'taken', lost: [], kept: [] });
      giveBack.mutate(hold.id); // Without a hold, the layout opens the seats.
    } else {
      recheckHold();
      retry();
    }
  };

  const typed = useCheckout.getState().contact;
  const start = typed.name || typed.mobile || typed.email ? typed : member;
  const { field, submit, read, isSending, failure } = useAppForm(
    formSchema,
    {
      name: start?.name ?? '',
      mobile: start?.mobile ?? '',
      email: start?.email ?? '',
      agree: false,
    },
    async ({ agree: _agree, ...contact }) => {
      if (!input || !isCurrent) return;
      const booking = { ...input, ...(input.food.length > 0 && { pickup: draft.pickup }), contact };
      try {
        const { paymentRedirectUrl } = await payment.mutateAsync({
          input: booking,
          key: keeper.keyFor(booking),
        });
        setIsLeaving(true);
        leaveTo(paymentRedirectUrl);
      } catch (problem) {
        setIsLeaving(false);
        refuse(problem);
        throw withFormNames(problem);
      }
    },
  );

  const seats = draft.seatIds.join(', ');
  const summary = input?.food.length ? t('bar.andFood', { seats }) : seats;
  useBookingBar({
    summary,
    quote,
    label: quote ? t('pay.action', { total: formatMoney(quote.total) }) : t('pay.actionWaiting'),
    note: t('finalSale'),
    form: FORM_ID,
    dimmed: Boolean(error),
    busy: isSending || isLeaving || (!isCurrent && !error),
  });

  return (
    <div className="relative flex flex-1 flex-col overflow-clip">
      <form
        id={FORM_ID}
        noValidate
        aria-label={t('pay.form')}
        onSubmit={(event) => void submit(event)}
        onChange={() => {
          const { name, mobile, email } = read();
          useCheckout.setState({ contact: { name, mobile, email } });
        }}
        className="side-padding relative my-auto grid gap-x-[4vw] gap-y-10 pt-7 pb-[max(9.5rem,min(15.5vw,25vh)+1.5rem)] max-sm:pb-[38vw] xl:grid-cols-2"
      >
        <div className="flex flex-col gap-6.5 max-sm:gap-5">
          <PageTitle className="mb-1.5 display text-[clamp(2.75rem,5.6vw,7.25rem)]">
            {t('pay.title')}
          </PageTitle>
          <Field label={t('common:form.name')} autoComplete="name" {...field('name')} />
          <Field
            label={t('common:form.mobile')}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            {...field('mobile')}
          />
          <Field
            label={t('pay.email')}
            type="email"
            inputMode="email"
            autoComplete="email"
            {...field('email')}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <section aria-label={t('pay.methods')}>
            <p className="text-soft">{t('pay.methods')}</p>
            <ul className="mt-1">
              {site.paymentMethods.map((method) => (
                <li
                  key={method}
                  className="motion-seen display pt-1.5 pb-2 text-[clamp(2rem,3.9vw,5.25rem)]"
                >
                  {method}
                </li>
              ))}
            </ul>
            <p className="mt-1 text-action">{t('pay.methodsNote')}</p>
          </section>

          {error && (
            <QuoteProblem
              error={error}
              onRetry={retry}
              foodAction={
                <Link
                  to={`/book/${showtime.id}/food`}
                  className="inline-flex min-h-11 items-center text-text underline underline-offset-4"
                >
                  {t('pay.changeFood')}
                </Link>
              }
            />
          )}
          {input && <PromoField input={input} />}
          {!member && <SignInHint showtimeId={showtime.id} />}
          {input && member && <PointsField input={input} balance={member.points} />}
          <Checkbox
            label={
              <Trans
                t={t}
                i18nKey="booking:pay.agree"
                components={{
                  1: <PolicyLink to="/policies/terms" />,
                  3: <PolicyLink to="/policies/refunds" />,
                }}
              />
            }
            {...field('agree')}
          />
          {/* Beside the pay button there is room for this on a wide screen only. */}
          <p className="font-semibold min-[65rem]:hidden">{t('finalSale')}</p>
          <FormFailure error={failure} />
        </div>
      </form>
      {quote && <GiantTotal text={formatMoney(quote.total).replace(/^Rs\s/, '')} />}
    </div>
  );
}

/** Opens beside this page, so that nothing typed here is lost. */
const PolicyLink = ({ to, children }: { to: string; children?: React.ReactNode }) => (
  <Link to={to} target="_blank" className="underline underline-offset-4">
    {children}
  </Link>
);

/** Decoration. The real total is in the bar and in the lines. */
const GiantTotal = ({ text }: { text: string }) => (
  <p
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[min(15.5vw,25vh)] text-center text-[25vw] leading-[.86] font-medium tracking-[-0.065em] whitespace-nowrap text-taken max-sm:h-[33vw] max-sm:text-[38vw]"
  >
    <span key={text} className="animate-letters inline-block">
      {text}
    </span>
  </p>
);
