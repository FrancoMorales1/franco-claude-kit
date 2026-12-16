import { faker } from '@faker-js/faker';
import { screen } from '@testing-library/react';
import { z } from 'zod';
import { renderWithProviders } from '@/test/render';
import { FormTextField } from './form-text-field';
import { useZodForm } from './use-zod-form';

const SignupSchema = z.object({
  email: z.email('Email inválido'),
  name: z.string().trim().min(2, 'Mínimo 2 caracteres'),
});

function SignupForm({ onSubmit }: { onSubmit: (data: z.output<typeof SignupSchema>) => void }) {
  const form = useZodForm(SignupSchema, { defaultValues: { email: '', name: '' } });
  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FormTextField control={form.control} name="email" label="Email" />
      <FormTextField
        control={form.control}
        name="name"
        label="Nombre"
        helperText="Como figura en tu DNI"
      />
      <button type="submit">Enviar</button>
    </form>
  );
}

describe('FormTextField + useZodForm', () => {
  it('muestra los errores del schema y no envía', async () => {
    const onSubmit = vi.fn();
    const { user } = renderWithProviders(<SignupForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('Email'), 'no-es-un-email');
    await user.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(await screen.findByText('Email inválido')).toBeInTheDocument();
    expect(screen.getByText('Mínimo 2 caracteres')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('valida cada campo al salir de él, sin esperar al submit', async () => {
    const { user } = renderWithProviders(<SignupForm onSubmit={vi.fn()} />);
    await user.type(screen.getByLabelText('Email'), 'mal');
    await user.tab();
    expect(await screen.findByText('Email inválido')).toBeInTheDocument();
    expect(screen.queryByText('Mínimo 2 caracteres')).not.toBeInTheDocument();
  });

  it('muestra el helperText mientras no hay error', () => {
    renderWithProviders(<SignupForm onSubmit={vi.fn()} />);
    expect(screen.getByText('Como figura en tu DNI')).toBeInTheDocument();
  });

  it('envía los datos ya parseados por el schema', async () => {
    const onSubmit = vi.fn();
    const { user } = renderWithProviders(<SignupForm onSubmit={onSubmit} />);
    const email = faker.internet.email();
    const name = faker.person.firstName();

    await user.type(screen.getByLabelText('Email'), email);
    await user.type(screen.getByLabelText('Nombre'), `  ${name}  `);
    await user.click(screen.getByRole('button', { name: 'Enviar' }));

    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ email, name });
  });
});
