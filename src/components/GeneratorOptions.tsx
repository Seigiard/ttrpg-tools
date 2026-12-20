import { Toolbar } from 'react-aria-components';
import { Button } from '@/components/ui/button';

interface Props<T extends string> {
  label: string;
  options: readonly T[];
  labels: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}

export function GeneratorOptions<T extends string>({
  label,
  options,
  labels,
  value,
  onChange,
}: Props<T>) {
  return (
    <div className="flex flex-col gap-3">
      <span className="font-mono text-xs uppercase tracking-wider text-text-muted">{label}</span>
      <Toolbar
        aria-label={label}
        className="inline-flex w-fit max-w-full flex-wrap items-center justify-center gap-1 rounded-lg bg-muted p-[3px]"
      >
        {options.map((option) => (
          <Button
            key={option}
            variant={value === option ? 'default' : 'ghost'}
            aria-pressed={value === option}
            className="flex-auto rounded-md px-2 py-1.5"
            onPress={() => onChange(option)}
          >
            {labels[option]}
          </Button>
        ))}
      </Toolbar>
    </div>
  );
}
