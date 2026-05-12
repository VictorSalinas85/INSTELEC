# Testing & CI/CD Frontend: INSTELEC Dotación & EPP

## 🎯 Propósito

Vitest, Testing Library, GitHub Actions.

---

## 🧪 Vitest

```javascript
describe('EntregaWizard', () => {
  it('valida stock insuficiente', () => {
    render(<EntregaWizard />);
    fireEvent.click(screen.getByText('Agregar'));
    // Mock API error
    expect(screen.getByText(/stock insuficiente/i)).toBeInTheDocument();
  });
});
```

---

## 🚀 GitHub Actions

```yaml
name: Test & Deploy
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: npm install
      - run: npm run test:coverage
      - run: npm run build
```

---

**Última actualización:** 2026-04-27  
**Versión:** 1.0
