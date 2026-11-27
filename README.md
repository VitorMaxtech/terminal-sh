# 🟢 TERMINAL.sh: o shell mais sagaz

> *Bem-vindo(a) ao terminal. Aqui, "não" é um comando que não existe.*

Um quiz interativo em forma de **terminal de verdade** para alegrar o dia de quem programa. Pela primeira vez na série, você **digita** em vez de clicar: as respostas são comandos, com Tab para completar, histórico nas setas e um sistema de arquivos para explorar. E a página ainda **brinca com a própria aba do navegador**.

**Jogue:** https://vitormaxtech.github.io/terminal-sh/
**Mande para alguém:** https://vitormaxtech.github.io/terminal-sh/?para=NomeDoColega

É o quinto da série, depois de **[Quer sair comigo?](https://vitormaxtech.github.io/quer-sair-comigo/)**, **[Missão Ares-10](https://vitormaxtech.github.io/missao-marte/)**, **[GambiarraOS 98](https://vitormaxtech.github.io/gambiarra-os/)** e **[Simulação 99](https://vitormaxtech.github.io/simulacao-99/)**. E é o **hub da série**: `ls ~/projetos` lista todos, e `open <projeto>` abre cada um.

## ⌨️ Um terminal que responde

- Boot com serviços subindo (e a *Motivação de Segunda-feira* falhando), login automático e banner em ASCII.
- `ls`, `cd`, `cat`, `git`, `vim` (boa sorte para sair), `sudo`, `ping`, `make`, `man`, `sysinfo`, `fortune`, `sl`, `matrix`, `bolachasay`, `tema`… e "Você quis dizer?" quando você erra o comando.
- Sons chiptune sintetizados na hora: tecla, Enter, erro e fanfarra.
- No celular, chips com os comandos sugeridos para tocar.

## 🗂️ A aba que brinca consigo mesma

- O **favicon** mostra a missão atual num anel de progresso, e o **título** reage ao que acontece.
- A aba **"trava"**: "(Não respondendo)", com um diálogo cujas opções são *Esperar* e *Esperar*.
- Saia da aba e ela sente sua falta: "👀 Volta!".
- Um **DevTools de mentirinha** (`devtools`) cujo Console sabe a melhor resposta. O DevTools de verdade também tem um recado.
- "Este terminal usa cookies." Recusar não é uma opção, e chovem bolachas.

## 🧪 12 missões, dois estilos

- **Múltipla escolha com memes:** o primeiro comando do dia, o build quebrado das 18h, como sair do Vim, a complexidade da hash map, o melhor nome de variável, como validar um e-mail.
- **Negar o "não":** o autocorretor troca "não" por "sim" enquanto você digita, `command not found`, `Permission denied` (e o `sudo` reporta você ao RH), o processo `nao` morre com `kill -9`, os testes provam que funcionou de primeira e, no fim, um `alias nao='sim'` no `.bashrc`.

## 🏁 Final

`./gerar_certificado.sh`, fogos em ASCII e o **Certificado de Sagacidade** em `~/certificado.txt`, com o seu cargo: de "estagiário(a) de shell" a "root do time".

🥚 Há um segredo escondido. Dizem que nem todo arquivo aparece no `ls`.

## 🛠️ Por dentro

- HTML, CSS e JavaScript puro, sem frameworks, dependências ou build.
- Um `<input>` de verdade: funciona com o teclado do celular, colar texto e leitor de tela (a saída é um `role="log"`).
- O favicon é desenhado num canvas a cada mudança.
- Respeita a configuração de reduzir movimento.
- O nome do link é usado só como texto, nunca como HTML.

Todos os textos e as artes em ASCII são originais.
