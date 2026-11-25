import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

async function createAccount(page) {
  const email = `loja-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@example.com`;
  await page.goto('/cadastro');
  await page.getByLabel('Seu nome').fill('Kayann Leandro de Sá');
  await page.getByRole('textbox', { name: 'E-mail', exact: true }).fill(email);
  await page.getByLabel(/^Senha/).fill('teste12345');
  await page.getByRole('button', { name: 'Criar minha conta' }).click();
  await expect(page.getByRole('heading', { name: 'Olá, Kayann!' })).toBeVisible();
  await expect(page.getByText('Carregando sua loja…')).toHaveCount(0);
  return email;
}

test('painel, exemplos, filtros, quadro e navegação no celular', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await createAccount(page);
  await page.getByRole('button', { name: 'Carregar exemplos', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Carregar exemplos' }).click();
  await expect(page.getByRole('link', { name: 'Vaso espiral', exact: true })).toBeVisible();
  await expect(page.getByText('Exemplos carregados. Conheça sua oficina!')).toBeVisible();
  await mkdir('../.artifacts', { recursive: true });
  await page.screenshot({ path: '../.artifacts/painel-desktop.png', fullPage: true });
  await page
    .getByRole('navigation')
    .getByRole('link', { name: /Encomendas/ })
    .click();
  await page.getByRole('textbox', { name: 'Buscar encomendas' }).fill('Vaso');
  await expect(page.locator('.data-table tbody tr')).toHaveCount(1);
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await page.getByRole('button', { name: 'Visualizar em quadro' }).click();
  await expect(page.locator('.kanban-card')).toHaveCount(6);
  await page.screenshot({ path: '../.artifacts/quadro-producao.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Olá, Kayann!' })).toBeVisible();
  await expect(page.locator('.loading-state')).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    .toBe(true);
  await page.screenshot({ path: '../.artifacts/painel-mobile.png', fullPage: true });
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Clientes', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Clientes', exact: true })).toBeVisible();
  await expect(page.locator('.client-card')).toHaveCount(4);
  expect(errors).toEqual([]);
});

test('criar, consultar, editar e excluir uma encomenda e seu cliente', async ({ page }) => {
  const email = await createAccount(page);
  await page.getByRole('link', { name: 'Nova encomenda', exact: true }).first().click();
  await page.getByRole('button', { name: 'Novo cliente', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nome do cliente').fill('Cliente do teste');
  await dialog.getByRole('textbox', { name: 'E-mail', exact: true }).fill('cliente@example.com');
  await dialog.getByLabel('Telefone / WhatsApp').fill('(35) 99999-1111');
  await dialog.getByRole('button', { name: 'Salvar cliente' }).click();
  await expect(dialog).not.toBeVisible();
  await page.getByLabel('Nome da encomenda').fill('Suporte articulado');
  await page.getByLabel(/^Cor/).fill('Preto');
  await page.getByLabel('Quantidade de peças').fill('2');
  await page.getByLabel('Valor por peça (R$)').fill('35.50');
  await page.getByLabel('Valor já recebido (R$)').fill('20');
  await page.getByRole('button', { name: 'Criar encomenda', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Suporte articulado', exact: true }),
  ).toBeVisible();
  await expect(page.getByText('R$ 71,00', { exact: true })).toBeVisible();
  await page.getByLabel('Etapa atual').selectOption('EM_PRODUCAO');
  await page.getByRole('button', { name: 'Salvar etapa' }).click();
  await expect(page.locator('.order-progress .status-badge')).toHaveText('Em impressão');
  await page.getByRole('link', { name: 'Editar encomenda' }).click();
  await page.getByLabel('Nome da encomenda').fill('Suporte articulado reforçado');
  await page.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByRole('heading', { name: 'Suporte articulado reforçado' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Suporte articulado reforçado' })).toBeVisible();
  await page.screenshot({ path: '../.artifacts/detalhes-encomenda.png', fullPage: true });
  await page.getByRole('button', { name: 'Sair da conta' }).click();
  await page.getByRole('textbox', { name: 'E-mail', exact: true }).fill(email);
  await page.getByLabel(/^Senha/).fill('errada123');
  await page.getByRole('button', { name: 'Entrar na minha loja' }).click();
  await expect(page.getByText('E-mail ou senha incorretos.')).toBeVisible();
  await page.getByLabel(/^Senha/).fill('teste12345');
  await page.getByRole('button', { name: 'Entrar na minha loja' }).click();
  await expect(page.getByRole('heading', { name: 'Olá, Kayann!' })).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Clientes', exact: true }).click();
  await page.getByRole('button', { name: 'Excluir Cliente do teste', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir', exact: true }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText(
    'Este cliente possui encomendas.',
  );
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar' }).click();
  await page
    .getByRole('navigation')
    .getByRole('link', { name: /Encomendas/ })
    .click();
  await page.getByRole('link', { name: 'Suporte articulado reforçado', exact: true }).click();
  await page.getByRole('button', { name: 'Excluir', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Toda criação começa com uma ideia.' }),
  ).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Clientes', exact: true }).click();
  await page.getByRole('button', { name: 'Excluir Cliente do teste', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Conheça quem está do outro lado da criação.' }),
  ).toBeVisible();
});
