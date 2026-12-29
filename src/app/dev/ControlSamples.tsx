import { useState } from 'react';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Field, TextArea } from '@/shared/ui/Field';
import { Select } from '@/shared/ui/Select';

const looks = ['primary', 'second', 'quiet'] as const;

export function ButtonSamples() {
  return (
    <div className="space-y-4">
      {looks.map((look) => (
        <div key={look} className="flex flex-wrap items-center gap-2.5">
          <Button look={look}>Book 7:15 pm</Button>
          <Button look={look} disabled>
            Disabled
          </Button>
          <Button look={look} loading>
            Loading
          </Button>
          <ButtonLink look={look} to="/dev/ui">
            As a link
          </ButtonLink>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2.5">
        <Button size="small">Small</Button>
        <Button size="large">Large</Button>
      </div>
    </div>
  );
}

export function FieldSamples() {
  const [agreed, setAgreed] = useState(false);
  return (
    <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
      <Field label="Mobile number" type="tel" autoComplete="tel" hint="We send your ticket here." />
      <Field
        label="Email for your tickets"
        type="email"
        defaultValue="nadeesha@"
        error="Add the part after the @ sign, like gmail.com"
      />
      <TextArea label="How can we help?" />
      <Select
        label="Language"
        options={[
          { value: 'all', label: 'All languages' },
          { value: 'si', label: 'Sinhala' },
        ]}
      />
      <Field label="Disabled" disabled defaultValue="Cannot change" />
      <Checkbox
        label="I agree to the terms"
        checked={agreed}
        onChange={(event) => setAgreed(event.target.checked)}
        error={agreed ? undefined : 'Tick this box to carry on.'}
      />
      <Field boxed label="Boxed, for staff admin" defaultValue="YC 4827" />
      <Field boxed label="Boxed with an error" error="Enter a price above zero." />
    </div>
  );
}
