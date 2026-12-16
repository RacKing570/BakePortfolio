const tabs = [...document.querySelectorAll('.source-view [role="tab"]')];

// Match comments and quoted literals first so their contents stay one color.
const javaTokens = /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(?<string>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(?<annotation>@\w+)|(?<keyword>\b(?:abstract|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|package|private|protected|public|return|short|static|super|switch|this|throw|throws|try|var|void|while|yield)\b)|(?<literal>\b(?:true|false|null|\d+(?:\.\d+)?)\b)|(?<type>\b[A-Z]\w*)|(?<method>\b[a-z_]\w*(?=\s*\())|(?<operator>[-+*/%=!&|<>?:]+)/g;

function formatSource(code) {
    const source = code.textContent;
    const lines = source.split('\n');
    if (lines.at(-1) === '') lines.pop();
    const gutter = document.createElement('span');
    gutter.className = 'line-numbers';
    gutter.setAttribute('aria-hidden', 'true');
    gutter.dataset.numbers = lines.map((_, index) => index + 1).join('\n');
    code.before(gutter);

    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const match of source.matchAll(javaTokens)) {
        fragment.append(source.slice(cursor, match.index));
        const token = document.createElement('span');
        token.className = 'java-' + Object.keys(match.groups).find(key => match.groups[key] !== undefined);
        token.textContent = match[0];
        fragment.append(token);
        cursor = match.index + match[0].length;
    }
    fragment.append(source.slice(cursor));
    code.replaceChildren(fragment);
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
