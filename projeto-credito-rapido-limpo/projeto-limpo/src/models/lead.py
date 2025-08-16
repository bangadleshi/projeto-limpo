from src.models.user import db
from datetime import datetime

class Lead(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    nome = db.Column(db.String(200), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    telefone = db.Column(db.String(20), nullable=False)
    whatsapp = db.Column(db.String(20), nullable=False)
    valor_desejado = db.Column(db.String(50), nullable=True)
    observacoes = db.Column(db.Text, nullable=True)
    data_criacao = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(50), default='novo')  # novo, contatado, aprovado, rejeitado
    banco_preferido = db.Column(db.String(50), nullable=True)
    
    def __repr__(self):
        return f'<Lead {self.nome}>'

    def to_dict(self):
        return {
            'id': self.id,
            'nome': self.nome,
            'email': self.email,
            'telefone': self.telefone,
            'whatsapp': self.whatsapp,
            'valor_desejado': self.valor_desejado,
            'observacoes': self.observacoes,
            'data_criacao': self.data_criacao.isoformat() if self.data_criacao else None,
            'status': self.status,
            'banco_preferido': self.banco_preferido
        }

class Simulacao(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    valor_emprestimo = db.Column(db.Float, nullable=False)
    parcelas = db.Column(db.Integer, nullable=False)
    banco = db.Column(db.String(50), nullable=False)
    taxa_juros = db.Column(db.Float, nullable=False)
    valor_parcela = db.Column(db.Float, nullable=False)
    valor_total = db.Column(db.Float, nullable=False)
    juros_total = db.Column(db.Float, nullable=False)
    data_simulacao = db.Column(db.DateTime, default=datetime.utcnow)
    ip_cliente = db.Column(db.String(45), nullable=True)
    
    def __repr__(self):
        return f'<Simulacao {self.valor_emprestimo}>'

    def to_dict(self):
        return {
            'id': self.id,
            'valor_emprestimo': self.valor_emprestimo,
            'parcelas': self.parcelas,
            'banco': self.banco,
            'taxa_juros': self.taxa_juros,
            'valor_parcela': self.valor_parcela,
            'valor_total': self.valor_total,
            'juros_total': self.juros_total,
            'data_simulacao': self.data_simulacao.isoformat() if self.data_simulacao else None,
            'ip_cliente': self.ip_cliente
        }

