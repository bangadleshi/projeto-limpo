import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Calculator, Phone, Mail, CheckCircle, TrendingDown, Clock, Shield, Users } from 'lucide-react'
import './App.css'
import heroImage from './assets/hero-image.png'
import bankMoney from './assets/bank-money.jpg'

function App() {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    whatsapp: '',
    valorDesejado: '',
    observacoes: ''
  })

  const [simuladorData, setSimuladorData] = useState({
    valorEmprestimo: '',
    parcelas: '',
    banco: 'agibank'
  })

  const [resultadoSimulacao, setResultadoSimulacao] = useState(null)

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (data.sucesso) {
        alert('Formulário enviado com sucesso! Entraremos em contato em breve.')
        setFormData({
          nome: '',
          email: '',
          telefone: '',
          whatsapp: '',
          valorDesejado: '',
          observacoes: ''
        })
      } else {
        alert('Erro ao enviar formulário: ' + data.erro)
      }
    } catch (error) {
      console.error('Erro:', error)
      alert('Erro ao conectar com o servidor.')
    }
  }

  const calcularSimulacao = async () => {
    const valor = parseFloat(simuladorData.valorEmprestimo)
    const parcelas = parseInt(simuladorData.parcelas)
    
    if (!valor || !parcelas) {
      alert('Por favor, preencha todos os campos do simulador.')
      return
    }

    try {
      const response = await fetch('/api/simulacoes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          valorEmprestimo: valor,
          parcelas: parcelas,
          banco: simuladorData.banco
        })
      })

      const data = await response.json()

      if (data.sucesso) {
        setResultadoSimulacao({
          valorParcela: data.resultado.valorParcela.toFixed(2),
          valorTotal: data.resultado.valorTotal.toFixed(2),
          jurosTotal: data.resultado.jurosTotal.toFixed(2),
          taxa: data.resultado.taxa.toFixed(2)
        })
      } else {
        alert('Erro ao calcular simulação: ' + data.erro)
      }
    } catch (error) {
      console.error('Erro:', error)
      alert('Erro ao conectar com o servidor.')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-blue-900">CréditoFácil</h1>
            <div className="flex items-center space-x-4">
              <Phone className="h-5 w-5 text-blue-600" />
              <span className="text-sm text-gray-600">(11) 9999-9999</span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-5xl font-bold mb-6 leading-tight">
                Crédito Consignado com as 
                <span className="text-yellow-300"> Melhores Taxas</span>
              </h2>
              <p className="text-xl mb-8 text-blue-100">
                Empréstimos pré-aprovados com taxas reduzidas a partir de 1,72% ao mês. 
                Parceria exclusiva com Agibank e Banco Mercantil.
              </p>
              <div className="flex flex-wrap gap-4 mb-8">
                <Badge className="bg-green-500 text-white px-4 py-2 text-lg">
                  <TrendingDown className="h-5 w-5 mr-2" />
                  Taxas até 60% menores
                </Badge>
                <Badge className="bg-yellow-500 text-white px-4 py-2 text-lg">
                  <Clock className="h-5 w-5 mr-2" />
                  Liberação em 24h
                </Badge>
                <Badge className="bg-purple-500 text-white px-4 py-2 text-lg">
                  <Shield className="h-5 w-5 mr-2" />
                  100% Seguro
                </Badge>
              </div>
              <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold px-8 py-4 text-lg">
                Simular Agora
              </Button>
            </div>
            <div className="text-center">
              <img src={heroImage} alt="Crédito Consignado" className="max-w-full h-auto rounded-lg shadow-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Vantagens */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h3 className="text-4xl font-bold text-center mb-12 text-gray-800">
            Por que escolher nosso Crédito Consignado?
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <TrendingDown className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <CardTitle className="text-xl text-gray-800">Taxas Reduzidas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  A partir de 1,72% ao mês no Banco Mercantil e 1,80% no Agibank. 
                  As menores taxas do mercado para você economizar mais.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <CheckCircle className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <CardTitle className="text-xl text-gray-800">Pré-Aprovado</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Análise de crédito já realizada. Se você tem margem consignável, 
                  seu empréstimo está praticamente aprovado.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <Clock className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <CardTitle className="text-xl text-gray-800">Rapidez</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Dinheiro na sua conta em até 24 horas após a aprovação. 
                  Processo 100% digital e sem burocracia.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Simulador */}
      <section id="simulador" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-4xl font-bold text-center mb-12 text-gray-800">
              <Calculator className="h-10 w-10 inline mr-4 text-blue-600" />
              Simulador de Crédito
            </h3>
            
            <Card className="shadow-xl">
              <CardHeader className="bg-blue-600 text-white">
                <CardTitle className="text-2xl">Simule seu Empréstimo Consignado</CardTitle>
                <CardDescription className="text-blue-100">
                  Descubra quanto você pode economizar com nossas taxas especiais
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="valor" className="text-lg font-semibold">Valor do Empréstimo</Label>
                      <Input
                        id="valor"
                        type="number"
                        placeholder="Ex: 50000"
                        value={simuladorData.valorEmprestimo}
                        onChange={(e) => setSimuladorData({...simuladorData, valorEmprestimo: e.target.value})}
                        className="text-lg p-4"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="parcelas" className="text-lg font-semibold">Número de Parcelas</Label>
                      <Input
                        id="parcelas"
                        type="number"
                        placeholder="Ex: 60"
                        value={simuladorData.parcelas}
                        onChange={(e) => setSimuladorData({...simuladorData, parcelas: e.target.value})}
                        className="text-lg p-4"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="banco" className="text-lg font-semibold">Banco Preferido</Label>
                      <select
                        id="banco"
                        value={simuladorData.banco}
                        onChange={(e) => setSimuladorData({...simuladorData, banco: e.target.value})}
                        className="w-full p-4 text-lg border border-gray-300 rounded-md"
                      >
                        <option value="mercantil">Banco Mercantil (1,72% a.m.)</option>
                        <option value="agibank">Agibank (1,80% a.m.)</option>
                      </select>
                    </div>
                    
                    <Button 
                      onClick={calcularSimulacao}
                      className="w-full bg-green-600 hover:bg-green-700 text-lg py-4"
                    >
                      Calcular Simulação
                    </Button>
                  </div>
                  
                  {resultadoSimulacao && (
                    <div className="bg-green-50 p-6 rounded-lg border-2 border-green-200">
                      <h4 className="text-2xl font-bold text-green-800 mb-4">Resultado da Simulação</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="font-semibold">Taxa de Juros:</span>
                          <span className="text-green-600 font-bold">{resultadoSimulacao.taxa}% a.m.</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-semibold">Valor da Parcela:</span>
                          <span className="text-green-600 font-bold">R$ {resultadoSimulacao.valorParcela}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-semibold">Total a Pagar:</span>
                          <span className="text-green-600 font-bold">R$ {resultadoSimulacao.valorTotal}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-semibold">Total de Juros:</span>
                          <span className="text-green-600 font-bold">R$ {resultadoSimulacao.jurosTotal}</span>
                        </div>
                      </div>
                      <div className="mt-4 p-4 bg-yellow-100 rounded border-l-4 border-yellow-500">
                        <p className="text-sm text-yellow-800">
                          <strong>Importante:</strong> Esta é uma simulação. Os valores finais podem variar conforme análise de crédito.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Formulário de Contato */}
      <section id="contato" className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-4xl font-bold text-center mb-12 text-gray-800">
              <Users className="h-10 w-10 inline mr-4 text-blue-600" />
              Solicite seu Crédito Pré-Aprovado
            </h3>
            
            <Card className="shadow-xl">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
                <CardTitle className="text-2xl">Formulário de Interesse</CardTitle>
                <CardDescription className="text-blue-100">
                  Preencha apenas se realmente estiver interessado em resgatar um empréstimo com taxa menor
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8">
                <form onSubmit={handleFormSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="nome" className="text-lg font-semibold">Nome Completo *</Label>
                      <Input
                        id="nome"
                        type="text"
                        required
                        value={formData.nome}
                        onChange={(e) => setFormData({...formData, nome: e.target.value})}
                        className="text-lg p-4"
                        placeholder="Seu nome completo"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="email" className="text-lg font-semibold">E-mail *</Label>
                      <Input
                        id="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="text-lg p-4"
                        placeholder="seu@email.com"
                      />
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="telefone" className="text-lg font-semibold">Telefone *</Label>
                      <Input
                        id="telefone"
                        type="tel"
                        required
                        value={formData.telefone}
                        onChange={(e) => setFormData({...formData, telefone: e.target.value})}
                        className="text-lg p-4"
                        placeholder="(11) 99999-9999"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="whatsapp" className="text-lg font-semibold">WhatsApp *</Label>
                      <Input
                        id="whatsapp"
                        type="tel"
                        required
                        value={formData.whatsapp}
                        onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                        className="text-lg p-4"
                        placeholder="(11) 99999-9999"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="valorDesejado" className="text-lg font-semibold">Valor Desejado</Label>
                    <Input
                      id="valorDesejado"
                      type="text"
                      value={formData.valorDesejado}
                      onChange={(e) => setFormData({...formData, valorDesejado: e.target.value})}
                      className="text-lg p-4"
                      placeholder="Ex: R$ 50.000"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="observacoes" className="text-lg font-semibold">Observações</Label>
                    <Textarea
                      id="observacoes"
                      value={formData.observacoes}
                      onChange={(e) => setFormData({...formData, observacoes: e.target.value})}
                      className="text-lg p-4"
                      placeholder="Conte-nos mais sobre sua necessidade..."
                      rows={4}
                    />
                  </div>
                  
                  <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-500">
                    <p className="text-blue-800">
                      <strong>Importante:</strong> Ao enviar este formulário, você confirma que tem interesse real em contratar um empréstimo consignado com taxas reduzidas. Nossa equipe entrará em contato para análise de crédito e apresentação das melhores condições.
                    </p>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-green-600 hover:bg-green-700 text-lg py-4 font-bold"
                  >
                    <Mail className="h-5 w-5 mr-2" />
                    Enviar Solicitação
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Bancos Parceiros */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h3 className="text-4xl font-bold text-center mb-12 text-gray-800">
            Nossos Bancos Parceiros
          </h3>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-2xl text-blue-600">Banco Mercantil</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600 mb-2">1,72% a.m.</div>
                <p className="text-gray-600 mb-4">Taxa mínima para empréstimo consignado</p>
                <ul className="text-left space-y-2 text-sm">
                  <li>✓ Limite pré-aprovado disponível</li>
                  <li>✓ Contratação pelo aplicativo</li>
                  <li>✓ Análise rápida de crédito</li>
                  <li>✓ Desconto direto em folha</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-2xl text-blue-600">Agibank</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600 mb-2">1,80% a.m.</div>
                <p className="text-gray-600 mb-4">Taxa competitiva para consignado</p>
                <ul className="text-left space-y-2 text-sm">
                  <li>✓ Contratação 100% digital</li>
                  <li>✓ Liberação em 24 horas</li>
                  <li>✓ Sem consulta SPC/Serasa</li>
                  <li>✓ Até 84x para pagar</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h4 className="text-xl font-bold mb-4">CréditoFácil</h4>
              <p className="text-gray-300">
                Especialistas em crédito consignado com as melhores taxas do mercado. 
                Parceria exclusiva com Agibank e Banco Mercantil.
              </p>
            </div>
            
            <div>
              <h4 className="text-xl font-bold mb-4">Contato</h4>
              <div className="space-y-2 text-gray-300">
                <div className="flex items-center">
                  <Phone className="h-4 w-4 mr-2" />
                  <span>(11) 9999-9999</span>
                </div>
                <div className="flex items-center">
                  <Mail className="h-4 w-4 mr-2" />
                  <span>contato@creditofacil.com</span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-xl font-bold mb-4">Horário de Atendimento</h4>
              <div className="text-gray-300">
                <p>Segunda a Sexta: 8h às 18h</p>
                <p>Sábado: 8h às 12h</p>
                <p>Domingo: Fechado</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 CréditoFácil. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App

