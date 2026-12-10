import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../test/utils';
import { SurveyPage } from './SurveyPage';

describe('SurveyPage (oculta)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('pide no indexarse en Google', () => {
    renderWithProviders(<SurveyPage />, { route: '/encuesta' });
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');
  });

  it('no envía si faltan las obligatorias', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    renderWithProviders(<SurveyPage />, { route: '/encuesta' });
    fireEvent.click(screen.getByRole('button', { name: /Enviar encuesta/ }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/obligatorias/));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('toma datos del link, manda las respuestas a Supabase y agradece', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetchMock);
    renderWithProviders(<SurveyPage />, { route: '/encuesta?nombre=Ana&pieza=Neverfull%20MM' });
    fireEvent.click(screen.getByRole('radio', { name: 'Conformidad general: 5 de 5' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Atención: 4 de 5' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Pieza como se describió: 5 de 5' }));
    fireEvent.click(screen.getByLabelText(/No aplica/));
    fireEvent.click(screen.getByRole('radio', { name: 'Recomendaría: 9' }));
    fireEvent.click(screen.getByRole('button', { name: /Enviar encuesta/ }));
    await waitFor(() => expect(screen.getByText('¡Gracias por tu opinión!')).toBeTruthy());
    const [url, opts] = fetchMock.mock.calls[0];
    expect(url).toContain('/rest/v1/rpc/encuesta_formulario');
    const { datos } = JSON.parse(opts.body);
    expect(datos).toMatchObject({ nombre: 'Ana', pieza: 'Neverfull MM', conformidad: 5, atencion: 4, estado_pieza: 5, entrega: '', recomendacion: 9 });
  });
});
