# Adivinha Livro (Web)
Um joguinho simples de adivinhação de livros feito com HTML, CSS e JavaScript puros.

## Como rodar
1. Baixe e extraia esta pasta.
2. Abra o arquivo `index.html` no navegador (duplo clique) ou use um servidor local.
3. (Opcional) Clique em **Baixar CSV modelo** para ver o formato de lista.
4. Para usar sua própria lista, clique em **Carregar CSV** e selecione um arquivo no formato:
   ```csv
   titulo,autor,ano,genero,descricao,pais
   ```

## Estrutura
```
adivinha-livros/
├─ index.html
├─ assets/
│  ├─ css/style.css
│  ├─ js/app.js
│  ├─ img/logo.svg
│  └─ data/livros.csv  ← modelo de CSV
```

## Personalização
- Cores e tipografia estão em `assets/css/style.css`.
- Lógica do jogo em `assets/js/app.js`.
- Ícone em `assets/img/logo.svg`.
