function escapeHtml(str: string) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function isSafeUrl(url: string) {
    try {
        const parsed = new URL(url, "http://localhost");
        return parsed.protocol === "http:" || parsed.protocol === "https:" || parsed.protocol === "mailto:";
    } catch {
        return false;
    }
}

const renderMarkdownPreview = (markdown: string) => {
    let html = escapeHtml(markdown);

    html = html.replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold mt-4 mb-2">$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold mt-5 mb-3">$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold mt-6 mb-4">$1</h1>');

    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>');

    html = html.replace(/\*(.*?)\*/g, '<em class="italic">$1</em>');

    html = html.replace(/!\[(.*?)\]\((.*?)\)/g, (_m: string, alt: string, src: string) => {
        if (!isSafeUrl(src)) return escapeHtml(`![${alt}](${src})`);
        return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" class="max-w-full h-auto my-4 rounded-lg" />`;
    });

    html = html.replace(/\[(.*?)\]\((.*?)\)/g, (_m: string, text: string, href: string) => {
        if (!isSafeUrl(href)) return escapeHtml(`[${text}](${href})`);
        return `<a href="${escapeHtml(href)}" class="text-blue-600 underline hover:text-blue-800" target="_blank" rel="noopener noreferrer">${text}</a>`;
    });

    html = html.replace(/```(.*?)```/gs, '<pre class="bg-gray-100 p-4 rounded-lg my-3 overflow-x-auto"><code>$1</code></pre>');

    html = html.replace(/`(.*?)`/g, '<code class="bg-gray-100 px-2 py-1 rounded text-sm font-mono">$1</code>');

    html = html.replace(/^&gt; (.*$)/gim, '<blockquote class="border-l-4 border-gray-300 pl-4 italic my-3">$1</blockquote>');

    html = html.replace(/^\* (.*$)/gim, '<li class="ml-6 list-disc">$1</li>');
    html = html.replace(/^- (.*$)/gim, '<li class="ml-6 list-disc">$1</li>');

    html = html.replace(/^\d+\. (.*$)/gim, '<li class="ml-6 list-decimal">$1</li>');

    html = html.replace(/\n\n/g, '</p><p class="mb-3">');
    html = '<p class="mb-3">' + html + '</p>';

    return html;
};


export default function RemarkPreview({value}: {value: string}) {
    return (
        <div>
            <div
                className="p-4 overflow-auto prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: renderMarkdownPreview(value) }}
            />
        </div>
     )
}
