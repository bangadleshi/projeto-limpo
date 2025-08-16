from flask import Blueprint, request, jsonify
from src.models.user import db
from src.models.lead import Lead, Simulacao
from datetime import datetime

leads_bp = Blueprint('leads', __name__)

@leads_bp.route('/leads', methods=['POST'])
def criar_lead():
    try:
        data = request.get_json()
        
        # Validar dados obrigatórios
        if not data.get('nome') or not data.get('email') or not data.get('telefone') or not data.get('whatsapp'):
            return jsonify({'erro': 'Nome, email, telefone e WhatsApp são obrigatórios'}), 400
        
        # Criar novo lead
        novo_lead = Lead(
            nome=data.get('nome'),
            email=data.get('email'),
            telefone=data.get('telefone'),
            whatsapp=data.get('whatsapp'),
            valor_desejado=data.get('valorDesejado', ''),
            observacoes=data.get('observacoes', ''),
            banco_preferido=data.get('bancoPreferido', '')
        )
        
        db.session.add(novo_lead)
        db.session.commit()
        
        return jsonify({
            'sucesso': True,
            'mensagem': 'Lead criado com sucesso!',
            'lead': novo_lead.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro interno do servidor: {str(e)}'}), 500

@leads_bp.route('/leads', methods=['GET'])
def listar_leads():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        status = request.args.get('status', '')
        
        query = Lead.query
        
        if status:
            query = query.filter(Lead.status == status)
        
        leads = query.order_by(Lead.data_criacao.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'leads': [lead.to_dict() for lead in leads.items],
            'total': leads.total,
            'pages': leads.pages,
            'current_page': page
        })
        
    except Exception as e:
        return jsonify({'erro': f'Erro interno do servidor: {str(e)}'}), 500

@leads_bp.route('/leads/<int:lead_id>', methods=['PUT'])
def atualizar_lead(lead_id):
    try:
        lead = Lead.query.get_or_404(lead_id)
        data = request.get_json()
        
        # Atualizar campos permitidos
        if 'status' in data:
            lead.status = data['status']
        if 'observacoes' in data:
            lead.observacoes = data['observacoes']
        if 'banco_preferido' in data:
            lead.banco_preferido = data['banco_preferido']
        
        db.session.commit()
        
        return jsonify({
            'sucesso': True,
            'mensagem': 'Lead atualizado com sucesso!',
            'lead': lead.to_dict()
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro interno do servidor: {str(e)}'}), 500

@leads_bp.route('/simulacoes', methods=['POST'])
def criar_simulacao():
    try:
        data = request.get_json()
        
        # Validar dados obrigatórios
        if not data.get('valorEmprestimo') or not data.get('parcelas') or not data.get('banco'):
            return jsonify({'erro': 'Valor do empréstimo, parcelas e banco são obrigatórios'}), 400
        
        valor = float(data.get('valorEmprestimo'))
        parcelas = int(data.get('parcelas'))
        banco = data.get('banco')
        
        # Taxas baseadas na pesquisa realizada
        taxas = {
            'agibank': 0.018,  # 1.80% ao mês
            'mercantil': 0.0172  # 1.72% ao mês
        }
        
        if banco not in taxas:
            return jsonify({'erro': 'Banco não suportado'}), 400
        
        taxa = taxas[banco]
        
        # Calcular simulação
        valor_parcela = (valor * taxa * (1 + taxa) ** parcelas) / ((1 + taxa) ** parcelas - 1)
        valor_total = valor_parcela * parcelas
        juros_total = valor_total - valor
        
        # Salvar simulação no banco
        nova_simulacao = Simulacao(
            valor_emprestimo=valor,
            parcelas=parcelas,
            banco=banco,
            taxa_juros=taxa,
            valor_parcela=valor_parcela,
            valor_total=valor_total,
            juros_total=juros_total,
            ip_cliente=request.remote_addr
        )
        
        db.session.add(nova_simulacao)
        db.session.commit()
        
        return jsonify({
            'sucesso': True,
            'resultado': {
                'valorParcela': round(valor_parcela, 2),
                'valorTotal': round(valor_total, 2),
                'jurosTotal': round(juros_total, 2),
                'taxa': round(taxa * 100, 2)
            },
            'simulacao': nova_simulacao.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'erro': f'Erro interno do servidor: {str(e)}'}), 500

@leads_bp.route('/simulacoes', methods=['GET'])
def listar_simulacoes():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)
        banco = request.args.get('banco', '')
        
        query = Simulacao.query
        
        if banco:
            query = query.filter(Simulacao.banco == banco)
        
        simulacoes = query.order_by(Simulacao.data_simulacao.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        
        return jsonify({
            'simulacoes': [simulacao.to_dict() for simulacao in simulacoes.items],
            'total': simulacoes.total,
            'pages': simulacoes.pages,
            'current_page': page
        })
        
    except Exception as e:
        return jsonify({'erro': f'Erro interno do servidor: {str(e)}'}), 500

@leads_bp.route('/dashboard', methods=['GET'])
def dashboard():
    try:
        # Estatísticas gerais
        total_leads = Lead.query.count()
        leads_novos = Lead.query.filter(Lead.status == 'novo').count()
        leads_contatados = Lead.query.filter(Lead.status == 'contatado').count()
        leads_aprovados = Lead.query.filter(Lead.status == 'aprovado').count()
        
        total_simulacoes = Simulacao.query.count()
        
        # Simulações por banco
        simulacoes_agibank = Simulacao.query.filter(Simulacao.banco == 'agibank').count()
        simulacoes_mercantil = Simulacao.query.filter(Simulacao.banco == 'mercantil').count()
        
        # Valor médio das simulações
        valor_medio_query = db.session.query(db.func.avg(Simulacao.valor_emprestimo)).scalar()
        valor_medio = round(valor_medio_query, 2) if valor_medio_query else 0
        
        return jsonify({
            'leads': {
                'total': total_leads,
                'novos': leads_novos,
                'contatados': leads_contatados,
                'aprovados': leads_aprovados
            },
            'simulacoes': {
                'total': total_simulacoes,
                'agibank': simulacoes_agibank,
                'mercantil': simulacoes_mercantil,
                'valor_medio': valor_medio
            }
        })
        
    except Exception as e:
        return jsonify({'erro': f'Erro interno do servidor: {str(e)}'}), 500

