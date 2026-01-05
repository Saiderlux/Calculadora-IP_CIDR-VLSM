let subnetCount = 1;

function ipToInt(ip) {
    const parts = ip.split('.').map(Number);
    return (parts[0] << 24) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
}

function intToIp(int) {
    return [
        (int >>> 24) & 0xFF,
        (int >>> 16) & 0xFF,
        (int >>> 8) & 0xFF,
        int & 0xFF
    ].join('.');
}

function cidrToMask(cidr) {
    const mask = -1 << (32 - cidr);
    return intToIp(mask >>> 0);
}

function validarIP(ip) {
    const parts = ip.split('.');
    if (parts.length !== 4) return false;
    return parts.every(part => {
        const num = Number(part);
        return num >= 0 && num <= 255 && part === num.toString();
    });
}

function calcularCIDRParaHosts(hosts) {
    let bits = Math.ceil(Math.log2(hosts + 2));
    return 32 - bits;
}

function showError(msg) {
    const errorDiv = document.getElementById('errorMsg');
    errorDiv.textContent = msg;
    errorDiv.style.display = 'block';
    document.getElementById('results').style.display = 'none';
    document.getElementById('summary').style.display = 'none';
}

function hideError() {
    document.getElementById('errorMsg').style.display = 'none';
}

function agregarSubred() {
    subnetCount++;
    const container = document.getElementById('subnetInputs');
    const newRow = document.createElement('div');
    newRow.className = 'subnet-input-row';
    newRow.innerHTML = `
        <label>${subnetCount}.</label>
        <input type="text" placeholder="Nombre de la subred" class="subnet-name">
        <input type="number" placeholder="Hosts" min="1" class="subnet-hosts">
    `;
    container.appendChild(newRow);
}

function quitarSubred() {
    if (subnetCount > 1) {
        const container = document.getElementById('subnetInputs');
        container.removeChild(container.lastChild);
        subnetCount--;
    }
}

function calcularVLSM() {
    hideError();

    const baseIP = document.getElementById('baseIP').value.trim();
    let baseCIDRInput = document.getElementById('baseCIDR').value.trim();

    // Validar IP base
    if (!validarIP(baseIP)) {
        showError('Dirección IP base inválida.');
        return;
    }

    // Validar CIDR
    if (!baseCIDRInput.startsWith('/')) {
        showError('El prefijo debe comenzar con / (ej: /24)');
        return;
    }

    const baseCIDR = parseInt(baseCIDRInput.substring(1));
    if (baseCIDR < 0 || baseCIDR > 32) {
        showError('CIDR inválido. Use un valor entre /0 y /32');
        return;
    }

    // Obtener subredes requeridas
    const subnetNames = document.querySelectorAll('.subnet-name');
    const subnetHosts = document.querySelectorAll('.subnet-hosts');
    const subredes = [];

    for (let i = 0; i < subnetNames.length; i++) {
        const name = subnetNames[i].value.trim();
        const hosts = parseInt(subnetHosts[i].value);

        if (name && hosts > 0) {
            subredes.push({ name, hostsRequeridos: hosts });
        }
    }

    if (subredes.length === 0) {
        showError('Debe ingresar al menos una subred con nombre y cantidad de hosts.');
        return;
    }

    // Ordenar subredes de mayor a menor (VLSM requiere este orden)
    subredes.sort((a, b) => b.hostsRequeridos - a.hostsRequeridos);

    // Calcular espacio disponible
    const baseIPInt = ipToInt(baseIP);
    const hostsDisponibles = Math.pow(2, 32 - baseCIDR) - 2;
    const totalRequerido = subredes.reduce((sum, s) => sum + s.hostsRequeridos, 0);

    // Calcular asignaciones VLSM
    const asignaciones = [];
    let currentIP = baseIPInt;

    for (const subred of subredes) {
        const cidr = calcularCIDRParaHosts(subred.hostsRequeridos);
        const mask = cidrToMask(cidr);
        const maskInt = ipToInt(mask);
        
        // Calcular dirección de red (alinear a límite de subred)
        const subnetSize = Math.pow(2, 32 - cidr);
        currentIP = Math.floor(currentIP / subnetSize) * subnetSize;
        
        const networkInt = currentIP;
        const broadcastInt = networkInt + subnetSize - 1;
        const firstHostInt = networkInt + 1;
        const lastHostInt = broadcastInt - 1;
        const hostsDisponiblesSubred = subnetSize - 2;

        // Verificar que no excedemos el espacio de la red base
        const baseNetworkInt = baseIPInt & ipToInt(cidrToMask(baseCIDR));
        const baseMaxInt = baseNetworkInt + Math.pow(2, 32 - baseCIDR) - 1;

        if (broadcastInt > baseMaxInt) {
            showError(`No hay suficiente espacio en la red base /${baseCIDR} para asignar todas las subredes.`);
            return;
        }

        asignaciones.push({
            nombre: subred.name,
            hostsRequeridos: subred.hostsRequeridos,
            hostsDisponibles: hostsDisponiblesSubred,
            network: intToIp(networkInt),
            cidr: cidr,
            mask: mask,
            firstHost: intToIp(firstHostInt),
            lastHost: intToIp(lastHostInt),
            broadcast: intToIp(broadcastInt)
        });

        currentIP = broadcastInt + 1;
    }

    // Mostrar resumen
    const totalAsignado = asignaciones.reduce((sum, a) => sum + a.hostsDisponibles, 0);
    document.getElementById('summaryBase').textContent = `${baseIP}/${baseCIDR}`;
    document.getElementById('summaryAvailable').textContent = hostsDisponibles.toLocaleString();
    document.getElementById('summaryRequired').textContent = totalRequerido.toLocaleString();
    document.getElementById('summaryAssigned').textContent = totalAsignado.toLocaleString();
    
    const porcentajeUso = ((totalAsignado / hostsDisponibles) * 100).toFixed(2);
    document.getElementById('summaryStatus').textContent = 
        `${porcentajeUso}% del espacio utilizado - ${asignaciones.length} subredes asignadas`;
    document.getElementById('summary').style.display = 'block';

    // Mostrar tabla de resultados
    const tbody = document.getElementById('subnetTableBody');
    tbody.innerHTML = '';

    asignaciones.forEach(asig => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td><strong>${asig.nombre}</strong></td>
            <td>${asig.hostsRequeridos}</td>
            <td>${asig.hostsDisponibles}</td>
            <td>${asig.network}/${asig.cidr}</td>
            <td>${asig.mask}</td>
            <td>${asig.firstHost}</td>
            <td>${asig.lastHost}</td>
            <td>${asig.broadcast}</td>
        `;
    });

    document.getElementById('results').style.display = 'block';
}

function limpiar() {
    document.getElementById('baseIP').value = '';
    document.getElementById('baseCIDR').value = '';
    
    // Limpiar todas las subredes excepto la primera
    const container = document.getElementById('subnetInputs');
    while (subnetCount > 1) {
        container.removeChild(container.lastChild);
        subnetCount--;
    }
    
    // Limpiar la primera subred
    document.querySelector('.subnet-name').value = '';
    document.querySelector('.subnet-hosts').value = '';
    
    document.getElementById('results').style.display = 'none';
    document.getElementById('summary').style.display = 'none';
    hideError();
}

// Permitir calcular con Enter en los campos de IP y CIDR
document.getElementById('baseIP').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') calcularVLSM();
});
document.getElementById('baseCIDR').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') calcularVLSM();
});
