console.log('=== Script carregado ===');

// ===== TRADUÇÕES - AJUSTE PARA O IDIOMA CORRETO =====
var MENSAGENS = {
    nomeInvalido: 'Proszę podać pełne imię i nazwisko',
    telefoneInvalido: 'Proszę podać poprawny numer telefonu (np. +48 123 456 789)',
    enviando: 'Wysyłanie...',
    botaoEnviar: 'ZAMÓW TERAZ', // Texto original do botão
    erro: 'Błąd',
    erroEnvio: 'Błąd wysyłania'
};
// =====================================================

function processSubmit(form) {
    console.log('📝 Processando envio!');

    var nameInput = form.querySelector('[name="name"]');
    var phoneInput = form.querySelector('[name="phone"]');

    var name = nameInput ? nameInput.value.trim() : '';
    var phone = phoneInput ? phoneInput.value.trim() : '';

    console.log('Nome:', name);
    console.log('Telefone:', phone);

    if (!name || name.length < 2) {
        alert(MENSAGENS.nomeInvalido);
        return;
    }

    // Phone validation: Must start with +48 and have exactly 9 digits after
    // Remove spaces and non-digit characters (except +) for validation check
    var cleanPhone = phone.replace(/[^\d+]/g, '');

    // Check if it starts with +48
    if (!cleanPhone.startsWith('+48')) {
        alert(MENSAGENS.telefoneInvalido);
        return;
    }

    // Check if it has exactly 9 digits after +48
    // Total length should be 3 (+48) + 9 = 12
    if (cleanPhone.length !== 12) {
        alert(MENSAGENS.telefoneInvalido);
        return;
    }

    console.log('✅ Validação OK!');

    var btn = form.querySelector('button[type="submit"]');
    if (btn) {
        btn.disabled = true;
        btn.style.opacity = '0.5';
        btn.textContent = MENSAGENS.enviando;
    }

    var formData = {};
    var inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(function (input) {
        if (input.name && input.value) {
            formData[input.name] = input.value;
        }
    });

    var urlParams = new URLSearchParams(window.location.search);
    ['gclid', 'web_id', 'sub1', 'sub2', 'sub3', 'sub4', 'sub5', 'utm_source', 'utm_medium', 'utm_campaign'].forEach(function (param) {
        var val = urlParams.get(param);
        if (val) formData[param] = val;
    });

    if (formData.gclid && !formData.sub1) {
        formData.sub1 = formData.gclid;
    }

    console.log('📤 Enviando para API:', formData);

    fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
    })
        .then(function (response) {
            console.log('📡 Resposta recebida! Status:', response.status);
            if (!response.ok) {
                return response.text().then(function (text) {
                    throw new Error('HTTP ' + response.status + ': ' + text);
                });
            }
            return response.json();
        })
        .then(function (data) {
            console.log('✅ Resposta da API:', data);
            if (data.success) {
                console.log('🎉 Sucesso! Redirecionando...');
                window.location.href = '/?status=success';
            } else {
                alert(MENSAGENS.erro + ': ' + (data.error || 'Unknown error'));
                if (btn) {
                    btn.disabled = false;
                    btn.style.opacity = '1';
                    btn.textContent = MENSAGENS.botaoEnviar;
                }
            }
        })
        .catch(function (error) {
            console.error('❌ Erro:', error);
            alert(MENSAGENS.erroEnvio + ': ' + error.message);
            if (btn) {
                btn.disabled = false;
                btn.style.opacity = '1';
                btn.textContent = MENSAGENS.botaoEnviar;
            }
        });
}

function initForm() {
    console.log('🔧 Iniciando configuração...');

    var forms = document.querySelectorAll('form');
    console.log('📋 Encontrados ' + forms.length + ' formulários');

    if (forms.length === 0) {
        console.warn('⚠️ Nenhum formulário encontrado ainda. Tentando novamente...');
        setTimeout(initForm, 500);
        return;
    }

    forms.forEach(function (form, index) {
        console.log('⚙️ Configurando formulário #' + index);

        // Find phone input in this form
        var phoneInput = form.querySelector('input[name="phone"]');
        if (phoneInput) {
            // Set initial value if empty
            if (!phoneInput.value) {
                phoneInput.value = '+48 ';
            }

            phoneInput.addEventListener('input', function (e) {
                var input = e.target;
                var value = input.value;

                // Remove all non-digit chars
                var rawDigits = value.replace(/\D/g, '');

                // If the number doesn't start with 48, prepend it.
                if (!rawDigits.startsWith('48')) {
                    rawDigits = '48' + rawDigits;
                }

                // Limit to 11 digits (48 + 9 digits)
                if (rawDigits.length > 11) {
                    rawDigits = rawDigits.substring(0, 11);
                }

                // Format nicely: +48 123 456 789
                var formatted = '+' + rawDigits;
                if (rawDigits.length > 2) {
                    formatted = '+48 ' + rawDigits.substring(2);
                }
                if (rawDigits.length > 5) {
                    formatted = '+48 ' + rawDigits.substring(2, 5) + ' ' + rawDigits.substring(5);
                }
                if (rawDigits.length > 8) {
                    formatted = '+48 ' + rawDigits.substring(2, 5) + ' ' + rawDigits.substring(5, 8) + ' ' + rawDigits.substring(8);
                }

                if (input.value !== formatted) {
                    input.value = formatted;
                }
            });

            phoneInput.addEventListener('focus', function (e) {
                if (e.target.value.trim() === '') {
                    e.target.value = '+48 ';
                }
            });
        }

        form.addEventListener('submit', function (e) {
            console.log('🎯 Submit event capturado!');
            e.preventDefault();
            e.stopImmediatePropagation();
            processSubmit(form);
        }, true);

        var buttons = form.querySelectorAll('button[type="submit"]');
        buttons.forEach(function (btn) {
            console.log('🔘 Adicionando listener no botão');
            btn.addEventListener('click', function (e) {
                console.log('🖱️ Botão clicado!');
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                processSubmit(form);
            }, true);
        });
    });

    console.log('✅ Configuração concluída!');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initForm);
} else {
    initForm();
}

window.addEventListener('load', function () {
    console.log('🌐 Window.load disparado...');
    setTimeout(initForm, 100);
});
