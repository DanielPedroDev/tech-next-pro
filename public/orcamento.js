// Formulário de orçamento: prepara os dados localmente e abre o WhatsApp para revisão.
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('quote-form');
    if (!form) return;

    const feedback = document.getElementById('quote-feedback');
    const whatsappNumber = '5581999606951';

    form.addEventListener('submit', event => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const data = new FormData(form);
        const message = [
            'Olá! Vim pelo site da Tech Next Pro e gostaria de solicitar um orçamento.',
            '',
            '*Nome:* ' + String(data.get('nome') || '').trim(),
            '*WhatsApp:* ' + String(data.get('telefone') || '').trim(),
            '*Serviço:* ' + String(data.get('servico') || '').trim(),
            '*Descrição:* ' + String(data.get('detalhes') || '').trim(),
            '*Prazo desejado:* ' + (String(data.get('prazo') || '').trim() || 'Não definido'),
            '*Faixa de investimento:* ' + (String(data.get('orcamento') || '').trim() || 'Prefiro conversar'),
            '',
            'Mensagem preparada pelo formulário do site. Aguardo o retorno!'
        ].join('\n');

        const url = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message);
        feedback.textContent = 'Abrindo o WhatsApp para você revisar e enviar a solicitação…';
        window.location.assign(url);
    });
});
