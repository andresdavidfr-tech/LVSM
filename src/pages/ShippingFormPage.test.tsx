import { describe, it, expect, vi, afterEach } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../test/utils';
import { ShippingFormPage } from './ShippingFormPage';

function llenar(label: RegExp, valor: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value: valor } });
}

describe('ShippingFormPage (oculta)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('pide no indexarse en Google', () => {
    renderWithProviders(<ShippingFormPage />, { route: '/formulario-envio' });
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');
  });

  it('manda los datos a Supabase y muestra la confirmación', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true, id: 7 }) });
    vi.stubGlobal('fetch', fetchMock);
    renderWithProviders(<ShippingFormPage />, { route: '/formulario-envio' });
    llenar(/^Nombre/, 'Ana');
    llenar(/^Apellido/, 'Pérez');
    llenar(/^DNI/, '30111222');
    llenar(/^Celular/, '11 2345-6789');
    llenar(/Dónde lo recibís/, 'Sucursal');
    llenar(/Sucursal donde retirás/, 'Andreani San Miguel');
    llenar(/^Provincia/, 'Buenos Aires');
    llenar(/^Localidad/, 'San Miguel');
    fireEvent.click(screen.getByRole('button', { name: /Enviar datos/ }));
    await waitFor(() => expect(screen.getByText('¡Gracias por confiar en LVSM!')).toBeTruthy());
    const [url, opts] = fetchMock.mock.calls[0];
    expect(url).toContain('/rest/v1/rpc/envio_formulario');
    const { datos } = JSON.parse(opts.body);
    expect(datos).toMatchObject({ nombre: 'Ana', tipo_entrega: 'Sucursal', sucursal: 'Andreani San Miguel' });
    expect(datos.calle).toBeUndefined();
  });
});
