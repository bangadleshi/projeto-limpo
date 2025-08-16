from flask import Blueprint, request, jsonify, render_template_string
from src.models.user import db
from src.models.lead import Lead, Simulacao
from datetime import datetime

admin_bp = Blueprint('admin', __name__)

# Template HTML simples para o painel administrativo
ADMIN_TEMPLATE = """
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Painel Administrativo - CréditoFácil</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #2563eb; text-align: center; margin-bottom: 30px; }
        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .stat-card { background: #f8fafc; padding: 20px; border-radius: 8px; border-left: 4px solid #2563eb; }
        .stat-number { font-size: 2em; font-weight: bold; color: #2563eb; }
        .stat-label { color: #64748b; margin-top: 5px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
        th { background-color: #f1f5f9; font-weight: 600; color: #374151; }
        tr:hover { background-color: #f8fafc; }
        .status { padding: 4px 8px; border-radius: 4px; font-size: 0.875em; font-weight: 500; }
        .status-novo { background-color: #dbeafe; color: #1e40af; }
        .status-contatado { background-color: #fef3c7; color: #92400e; }
        .status-aprovado { background-color: #d1fae5; color: #065f46; }
        .status-rejeitado { background-color: #fee2e2; color: #991b1b; }
        .btn { padding: 6px 12px; border: none; border-radius: 4px; cursor: pointer; font-size: 0.875em; }
        .btn-primary { background-color: #2563eb; color: white; }
        .btn-success { background-color: #059669; color: white; }
        .btn-danger { background-color: #dc2626; color: white; }
        .section { margin-bottom: 40px; }
        .section h2 { color: #374151; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🏦 Painel Administrativo - CréditoFácil</h1>
        
        <div class="section">
            <h2>📊 Estatísticas Gerais</h2>
            <div class="stats">
                <div class="stat-card">
                    <div class="stat-number">{{ stats.leads.total }}</div>
                    <div class="stat-label">Total de Leads</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">{{ stats.leads.novos }}</div>
                    <div class="stat-label">Leads Novos</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">{{ stats.leads.aprovados }}</div>
                    <div class="stat-label">Leads Aprovados</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">{{ stats.simulacoes.total }}</div>
                    <div class="stat-label">Total de Simulações</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">R$ {{ "%.2f"|format(stats.simulacoes.valor_medio) }}</div>
                    <div class="stat-label">Valor Médio Simulado</div>
                </div>
            </div>
        </div>

        <div class="section">
            <h2>👥 Leads Recentes</h2>
            <table>
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>Email</th>
                        <th>Telefone</th>
                        <th>WhatsApp</th>
                        <th>Valor Desejado</th>
                        <th>Status</th>
                        <th>Data</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    {% for lead in leads %}
                    <tr>
                        <td>{{ lead.nome }}</td>
                        <td>{{ lead.email }}</td>
                        <td>{{ lead.telefone }}</td>
                        <td>{{ lead.whatsapp }}</td>
                        <td>{{ lead.valor_desejado or '-' }}</td>
                        <td><span class="status status-{{ lead.status }}">{{ lead.status.title() }}</span></td>
                        <td>{{ lead.data_criacao.strftime('%d/%m/%Y %H:%M') if lead.data_criacao else '-' }}</td>
                        <td>
                            <button class="btn btn-primary" onclick="atualizarStatus({{ lead.id }}, 'contatado')">Contatar</button>
                            <button class="btn btn-success" onclick="atualizarStatus({{ lead.id }}, 'aprovado')">Aprovar</button>
                        </td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>

        <div class="section">
            <h2>🧮 Simulações Recentes</h2>
            <table>
                <thead>
                    <tr>
                        <th>Valor</th>
                        <th>Parcelas</th>
                        <th>Banco</th>
                        <th>Taxa</th>
                        <th>Valor Parcela</th>
                        <th>Total a Pagar</th>
                        <th>Data</th>
                    </tr>
                </thead>
                <tbody>
                    {% for sim in simulacoes %}
                    <tr>
                        <td>R$ {{ "%.2f"|format(sim.valor_emprestimo) }}</td>
                        <td>{{ sim.parcelas }}x</td>
                        <td>{{ sim.banco.title() }}</td>
                        <td>{{ "%.2f"|format(sim.taxa_juros * 100) }}%</td>
                        <td>R$ {{ "%.2f"|format(sim.valor_parcela) }}</td>
                        <td>R$ {{ "%.2f"|format(sim.valor_total) }}</td>
                        <td>{{ sim.data_simulacao.strftime('%d/%m/%Y %H:%M') if sim.data_simulacao else '-' }}</td>
                    </tr>
                    {% endfor %}
                </tbody>
            </table>
        </div>
    </div>

    <script>
        function atualizarStatus(leadId, novoStatus) {
            fetch(`/admin/leads/${leadId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status: novoStatus })
            })
            .then(response => response.json())
            .then(data => {
                if (data.sucesso) {
                    alert('Status atualizado com sucesso!');
                    location.reload();
                } else {
                    alert('Erro ao atualizar status: ' + data.erro);
                }
            })
            .catch(error => {
                console.error('Erro:', error);
                alert('Erro ao conectar com o servidor.');
            });
        }
    </script>
</body>
</html>
"""

@admin_bp.route('/admin')
def admin_dashboard():
    try:
        # Buscar estatísticas
        total_leads = Lead.query.count()
        leads_novos = Lead.query.filter(Lead.status == 'novo').count()
        leads_contatados = Lead.query.filter(Lead.status == 'contatado').count()
        leads_aprovados = Lead.query.filter(Lead.status == 'aprovado').count()
        
        total_simulacoes = Simulacao.query.count()
        
        # Valor médio das simulações
        valor_medio_query = db.session.query(db.func.avg(Simulacao.valor_emprestimo)).scalar()
        valor_medio = valor_medio_query if valor_medio_query else 0
        
        stats = {
            'leads': {
                'total': total_leads,
                'novos': leads_novos,
                'contatados': leads_contatados,
                'aprovados': leads_aprovados
            },
            'simulacoes': {
                'total': total_simulacoes,
                'valor_medio': valor_medio
            }
        }
        
        # Buscar leads recentes
        leads = Lead.query.order_by(Lead.data_criacao.desc()).limit(20).all()
        
        # Buscar simulações recentes
        simulacoes = Simulacao.query.order_by(Simulacao.data_simulacao.desc()).limit(20).all()
        
        return render_template_string(ADMIN_TEMPLATE, stats=stats, leads=leads, simulacoes=simulacoes)
        
    except Exception as e:
        return f"Erro interno do servidor: {str(e)}", 500

@admin_bp.route('/admin/leads/<int:lead_id>', methods=['PUT'])
def atualizar_lead_admin(lead_id):
    try:
        lead = Lead.query.get_or_404(lead_id)
        data = request.get_json()
        
        if 'status' in data:
            lead.status = data['status']
        
        db.session.commit()
        
        return jsonify({
            'sucesso': True,
            'mensagem': 'Lead atualizado com sucesso!',
            'lead': lead.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro interno do servidor: {str(e)}'}), 500

