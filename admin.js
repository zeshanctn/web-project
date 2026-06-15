document.addEventListener("DOMContentLoaded", () => {
    const dataMatrix = JSON.parse(localStorage.getItem('cyberShield_DB'));
    if (!dataMatrix) return;

    const tableBody = document.getElementById('adminReportTableBody');
    if (tableBody) {
        if (dataMatrix.reports.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:20px; color:var(--text-muted);">No threat telemetry recorded. System secure.</td></tr>`;
        } else {
            tableBody.innerHTML = dataMatrix.reports.map(rep => `
                <tr style="border-bottom: 1px solid var(--border);">
                   <td style="padding:12px; color:#fff; font-weight:600;">${rep.name}</td>
                   <td style="padding:12px; color:var(--accent2);">${rep.email}</td>
                   <td style="padding:12px;"><span style="color:var(--red); font-weight:bold;">[${rep.type}]</span></td>
                   <td style="padding:12px; color:var(--text-muted);">${rep.desc}</td>
                </tr>
            `).join('');
        }
    }

    const entryForm = document.getElementById('adminThreatForm');
    if (entryForm) {
        entryForm.onsubmit = (e) => {
            e.preventDefault();
            dataMatrix.threats.push({
                id: Date.now(),
                title: document.getElementById('addTitle').value,
                icon: "fa-user-shield",
                color: "purple",
                badge: "Vector Added",
                desc: document.getElementById('addDesc').value,
                points: ["Realtime database matrix entry"],
                severity: document.getElementById('addSeverity').value
            });
            localStorage.setItem('cyberShield_DB', JSON.stringify(dataMatrix));
            alert("🎯 Verification complete: Written to JSON structure mapping.");
            window.location.reload();
        };
    }
});