document.addEventListener("DOMContentLoaded", function () {
    const btnGenerateSignature = document.getElementById("btnGenerateSignature");
    const btnDownloadSignature2 = document.getElementById("btnDownloadSignature2");

    btnGenerateSignature.addEventListener("click", function () {
        if (validateForm()) {
            updatePreview();
        }
    });

    btnDownloadSignature2.addEventListener("click", function () {
        if (validateForm()) {
            updatePreview();
            setTimeout(() => downloadSignature(), 100);
        }
    });

    function updatePreview() {
        const values = {
            name: getValue("name"),
            surname: getValue("surname"),
            department: getValue("dept"),
            cell: getValue("cell"),
            ramal: getValue("ramal"),
            cidade: getValue("cidade")
        };

        // Formata o celular
        const formattedCell = formatCellInput(values.cell);

        // Atualiza os campos da assinatura
        updateField("name2", "textContent", `${values.name} ${values.surname}`);
        updateField("department2", "textContent", values.department);
        updateField("address2", "textContent", values.cidade);

        // Atualiza o ramal
        const ramalText = values.ramal ? `Ramal ${values.ramal}` : '';
        updateField("ramalNumber2", "textContent", ramalText);

        // Atualiza o celular com ícone
        const mobileElement = document.getElementById("mobile2");
        const previewElement = document.querySelector(".preview");
        if (mobileElement) {
            if (formattedCell && !formattedCell.includes('inválido')) {
                mobileElement.innerHTML = '<i class="fa-solid fa-phone"></i> ' + formattedCell;
                // Reseta a altura para o valor padrão do CSS
                previewElement.style.height = "165px";
            } else {
                mobileElement.innerHTML = '';
                previewElement.style.height = "150px";
            }
        }
    }

    function getValue(elementId) {
        const element = document.getElementById(elementId);
        return element ? element.value.trim() : '';
    }

    function updateField(elementId, property, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element[property] = value || '';
        }
    }

    function formatCellInput(rawNumber) {
        if (!rawNumber) {
            return '';
        }

        rawNumber = rawNumber.replace(/[^\d]/g, '');
        
        if (rawNumber.length !== 11) {
            return 'Número de celular inválido';
        }

        let formattedNumber = '+55 (' + rawNumber.slice(0, 2) + ') ';
        formattedNumber += rawNumber.slice(2, 7) + ' ';
        formattedNumber += rawNumber.slice(7, 11);

        return formattedNumber;
    }

    function validateForm() {
        const requiredFields = [
            { id: "name", name: "Nome do Colaborador" },
            { id: "surname", name: "sobrenome do Colaborador" },
            { id: "dept", name: "Setor" },
            { id: "ramal", name: "Ramal" },
            { id: "cidade", name: "Cidade" }
        ];

        let isValid = true;

        document.querySelectorAll('.error-message').forEach(msg => msg.remove());

        requiredFields.forEach(field => {
            const input = document.getElementById(field.id);
            const value = input.value.trim();

            if (!value) {
                isValid = false;
                showError(input, `${field.name} é obrigatório`);
            }
        });

        const cellInput = document.getElementById("cell");
        const cellValue = cellInput.value.trim();
        
        if (cellValue) {
            const digitsOnly = cellValue.replace(/[^\d]/g, '');
            if (digitsOnly.length !== 11) {
                isValid = false;
                showError(cellInput, 'O celular deve ter 11 dígitos (DDD + número)');
            }
        }

        return isValid;
    }

    function showError(input, message) {
        const existingError = input.parentElement.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }

        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.color = '#e74c3c';
        errorDiv.style.fontSize = '12px';
        errorDiv.style.marginTop = '5px';
        errorDiv.textContent = message;

        input.parentElement.appendChild(errorDiv);

        input.addEventListener('input', function () {
            const error = input.parentElement.querySelector('.error-message');
            if (error && input.value.trim()) {
                error.remove();
            }
        }, { once: true });
    }

    function downloadSignature() {
    const previewTable = document.getElementById("preview");
    const employeeName = getValue("name") || "assinatura";
    const employeeSurname = getValue("surname") || "assinatura";
    const fileName = `${employeeName}_${employeeSurname}_assinatura.png`;

    html2canvas(previewTable, {
        scale: 4,
        useCORS: true,
        logging: false,
        backgroundColor: null,
        allowTaint: true,
        scrollY: -window.scrollY,
        scrollX: -window.scrollX
    }).then(canvas => {
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        const borderRadius = 100;
        const padding = 4;

        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;

        tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);

        tempCtx.beginPath();
        tempCtx.moveTo(borderRadius + padding, padding);
        tempCtx.lineTo(tempCanvas.width - borderRadius - padding, padding);
        tempCtx.quadraticCurveTo(tempCanvas.width - padding, padding, tempCanvas.width - padding, borderRadius + padding);
        tempCtx.lineTo(tempCanvas.width - padding, tempCanvas.height - borderRadius - padding);
        tempCtx.quadraticCurveTo(tempCanvas.width - padding, tempCanvas.height - padding, tempCanvas.width - borderRadius - padding, tempCanvas.height - padding);
        tempCtx.lineTo(borderRadius + padding, tempCanvas.height - padding);
        tempCtx.quadraticCurveTo(padding, tempCanvas.height - padding, padding, tempCanvas.height - borderRadius - padding);
        tempCtx.lineTo(padding, borderRadius + padding);
        tempCtx.quadraticCurveTo(padding, padding, borderRadius + padding, padding);
        tempCtx.closePath();

        tempCtx.clip();
        tempCtx.drawImage(canvas, 0, 0);

        const newCanvas = document.createElement('canvas');
        const newCtx = newCanvas.getContext('2d');
        
        const scaleFactor = 0.50;
        newCanvas.width = tempCanvas.width * scaleFactor;
        newCanvas.height = tempCanvas.height * scaleFactor;
        
        newCtx.drawImage(tempCanvas, 0, 0, newCanvas.width, newCanvas.height);

        const link = document.createElement("a");
        link.download = fileName;
        link.href = newCanvas.toDataURL("image/png", 1.0);
        link.click();
    }).catch(error => {
        console.error("Erro ao gerar imagem:", error);
        alert("Erro ao gerar imagem. Verifique o console para mais detalhes.");
    });
}
});