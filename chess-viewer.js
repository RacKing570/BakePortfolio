const tabs = [...document.querySelectorAll('.source-view [role="tab"]')];

// Match comments and quoted literals first so their contents stay one color.
const javaTokens = /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(?<string>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(?<annotation>@\w+)|(?<keyword>\b(?:abstract|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|package|private|protected|public|return|short|static|super|switch|this|throw|throws|try|var|void|while|yield)\b)|(?<literal>\b(?:true|false|null|\d+(?:\.\d+)?)\b)|(?<type>\b[A-Z]\w*)|(?<method>\b[a-z_]\w*(?=\s*\())|(?<operator>[-+*/%=!&|<>?:]+)/g;

// Match declarations in the displayed Java classes, ignoring braces inside literals and comments.
function methodRanges(source) {
    const masked = source.replace(javaTokens, (token, ...args) => {
        const { comment, string } = args.at(-1);
        return comment || string ? token.replace(/[^\n]/g, ' ') : token;
    });
    const methods = [];
    const declaration = /^\s*(?:public|private|protected)\s+[^;{}()]*?\b(\w+)\s*\([^;{}()]*\)\s*\{/gm;
    for (const match of masked.matchAll(declaration)) {
        const open = match.index + match[0].length - 1;
        const start = masked.slice(0, open).split('\n').length - 1;
        let depth = 1;
        let end = start;
        for (let i = open + 1; depth && i < masked.length; i++) {
            if (masked[i] === '{') depth++;
            if (masked[i] === '}') depth--;
            if (masked[i] === '\n') end++;
        }
        if (!depth && end > start) methods.push({ start, end, name: match[1] });
    }
    return methods;
}

function formatSource(code) {
    const source = code.textContent;
    const gutter = document.createElement('span');
    gutter.className = 'line-numbers';
    const rows = source.split('\n').map((_, index) => {
        const number = document.createElement('span');
        number.className = 'source-number';
        number.dataset.line = index + 1;
        gutter.append(number);
        return document.createElement('span');
    });
    code.before(gutter);

    let line = 0;
    function append(text, type) {
        // Split multiline comments too, so folding never breaks highlighting.
        text.split('\n').forEach((part, index) => {
            if (index) rows[line++].append('\n');
            if (!part) return;
            if (!type) return rows[line].append(part);
            const token = document.createElement('span');
            token.className = 'java-' + type;
            token.textContent = part;
            rows[line].append(token);
        });
    }

    let cursor = 0;
    for (const match of source.matchAll(javaTokens)) {
        append(source.slice(cursor, match.index));
        append(match[0], Object.keys(match.groups).find(key => match.groups[key] !== undefined));
        cursor = match.index + match[0].length;
    }
    append(source.slice(cursor));
    if (source.endsWith('\n')) gutter.lastChild.remove();
    code.replaceChildren(...rows);

    for (const { start, end, name } of methodRanges(source)) {
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'fold-toggle';
        const preview = document.createElement('button');
        preview.type = 'button';
        preview.className = 'fold-preview';
        preview.title = 'Expand ' + name;
        preview.setAttribute('aria-label', preview.title);
        const header = rows[start];
        // Keep the newline after the collapsed preview.
        header.lastChild.before(preview);
        gutter.children[start].append(toggle);

        function setFolded(folded) {
            toggle.title = (folded ? 'Expand ' : 'Collapse ') + name + ' at line ' + (start + 1);
            toggle.setAttribute('aria-label', toggle.title);
            toggle.setAttribute('aria-expanded', String(!folded));
            preview.hidden = !folded;
            for (let i = start + 1; i <= end; i++) {
                rows[i].hidden = folded;
                gutter.children[i].hidden = folded;
            }
        }
        setFolded(false);
        toggle.addEventListener('click', () => setFolded(preview.hidden));
        preview.addEventListener('click', () => {
            toggle.focus({ preventScroll: true });
            setFolded(false);
        });
    }
}

document.querySelectorAll('.source-view pre code').forEach(formatSource);

function selectFile(active) {
    for (const tab of tabs) {
        const selected = tab === active;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    }
    active.focus({ preventScroll: true });
    active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectFile(tab));
    tab.addEventListener('keydown', event => {
        const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: tabs.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        selectFile(tabs[(next + tabs.length) % tabs.length]);
    });
});
