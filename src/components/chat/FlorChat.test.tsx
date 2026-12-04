import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FlorChat } from './FlorChat';
import { partirLinks } from '../../lib/flor';

afterEach(() => vi.unstubAllGlobals());

describe('FlorChat', () => {
  it('abre el chat, manda el mensaje y muestra la respuesta de Flor', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ respuesta: '¡Sí! La tenemos en stock 👜', fotos: [] }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<FlorChat />);

    await user.click(screen.getByRole('button', { name: /Chatear con Flor/i }));
    await user.type(screen.getByLabelText('Tu mensaje'), '¿Tienen la Speedy?');
    await user.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(await screen.findByText('¡Sí! La tenemos en stock 👜')).toBeInTheDocument();
    const cuerpo = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(cuerpo.texto).toBe('¿Tienen la Speedy?');
    expect(cuerpo.sesion).toMatch(/^[A-Za-z0-9-]{8,64}$/);
  });

  it('si no hay conexión, ofrece el WhatsApp', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('sin red')));
    const user = userEvent.setup();
    render(<FlorChat />);
    await user.click(screen.getByRole('button', { name: /Chatear con Flor/i }));
    await user.type(screen.getByLabelText('Tu mensaje'), 'hola{Enter}');
    expect(await screen.findByText(/no me pude conectar/i)).toBeInTheDocument();
  });
});

describe('partirLinks', () => {
  it('separa los links del texto', () => {
    expect(partirLinks('Escribinos a https://wa.me/5491134041112 y listo.')).toEqual([
      { texto: 'Escribinos a ' },
      { texto: 'https://wa.me/5491134041112', link: 'https://wa.me/5491134041112' },
      { texto: ' y listo.' },
    ]);
  });
});
