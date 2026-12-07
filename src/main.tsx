import React, { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, Boxes, BriefcaseBusiness,
  CalendarDays, Check, ChevronDown, CircleHelp, ClipboardList, Cloud,
  Command, CreditCard, Download, Ellipsis, FileChartColumn, FileText,
  LayoutDashboard, LifeBuoy, Menu, Package, Plus, Search, Settings,
  ShoppingBag, ShoppingCart, Sparkles, Store, Users, Wallet, WifiOff,
  X, Zap
} from 'lucide-react'
import './style.css'

type Product = { id: number; name: string; sku: string; category: string; price: number; stock: number }
type Sale = { id: number; total: number; time: string; method: string }
const seedProducts: Product[] = [
  { id: 1, name: 'Café molido 250 g', sku: 'CAF-025', category: 'Alimentación', price: 5.9, stock: 34 },
  { id: 2, name: 'Taza cerámica', sku: 'TAZ-010', category: 'Accesorios', price: 8.5, stock: 18 },
  { id: 3, name: 'Agua mineral 1,5 L', sku: 'AGU-150', category: 'Bebidas', price: 1.2, stock: 62 },
  { id: 4, name: 'Bolsa reutilizable', sku: 'BOL-002', category: 'Accesorios', price: 2.4, stock: 7 },
]
const money = (n: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n)
const read = <T,>(key: string, fallback: T): T => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback } catch { return fallback }
}

function App() {
  const [section, setSection] = useState('Resumen')
  const [products, setProducts] = useState<Product[]>(() => read('ubs-products', seedProducts))
  const [sales, setSales] = useState<Sale[]>(() => read('ubs-sales', [
    { id: 1048, total: 42.8, time: '10:42', method: 'Tarjeta' },
    { id: 1047, total: 18.5, time: '10:18', method: 'Efectivo' },
    { id: 1046, total: 9.9, time: '09:56', method: 'Tarjeta' },
  ]))
  const [query, setQuery] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [newPrice, setNewPrice] = useState('0')
  const [cart, setCart] = useState<number[]>([])
  const [mobileNav, setMobileNav] = useState(false)
  const [notice, setNotice] = useState('')
  const [businessName, setBusinessName] = useState(() => localStorage.getItem('ubs-business') || 'Mi negocio')
  const [editingBusiness, setEditingBusiness] = useState(false)
  const [online] = useState(() => navigator.onLine)

  const saveProducts = (next: Product[]) => { setProducts(next); localStorage.setItem('ubs-products', JSON.stringify(next)) }
  const saveSales = (next: Sale[]) => { setSales(next); localStorage.setItem('ubs-sales', JSON.stringify(next)) }
  const filtered = useMemo(() => products.filter(p => (p.name + p.sku + p.category).toLowerCase().includes(query.toLowerCase())), [products, query])
  const todayTotal = sales.reduce((sum, sale) => sum + sale.total, 0)
  const cartTotal = cart.reduce((sum, id) => sum + (products.find(p => p.id === id)?.price || 0), 0)
  const notify = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(''), 2600) }

  const addProduct = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    const next = [...products, { id: Date.now(), name: newName.trim(), sku: 'NEW-' + (products.length + 1), category: 'General', price: Math.max(0, Number(newPrice)), stock: 0 }]
    saveProducts(next); setNewName(''); setNewPrice('0'); setShowAdd(false); notify('Producto añadido correctamente')
  }
  const addToCart = (product: Product) => {
    const quantityInCart = cart.filter(id => id === product.id).length
    if (quantityInCart >= product.stock) {
      notify('No hay más unidades disponibles de este producto')
      return
    }
    setCart(current => [...current, product.id])
  }
  const finishSale = () => {
    if (!cart.length) return
    const quantities = cart.reduce<Record<number, number>>((acc, id) => {
      acc[id] = (acc[id] || 0) + 1
      return acc
    }, {})
    const insufficient = Object.entries(quantities).find(([id, quantity]) => {
      const product = products.find(p => p.id === Number(id))
      return !product || product.stock < quantity
    })
    if (insufficient) {
      notify('Stock insuficiente. Revisa el ticket antes de cobrar.')
      return
    }
    const updatedProducts = products.map(product => ({
      ...product,
      stock: product.stock - (quantities[product.id] || 0),
    }))
    const next = [{ id: (sales[0]?.id || 1048) + 1, total: cartTotal, time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }), method: 'Efectivo' }, ...sales]
    saveProducts(updatedProducts)
    saveSales(next)
    setCart([])
    notify('Venta registrada y existencias actualizadas')
  }

  const nav = [
    { label: 'Resumen', icon: LayoutDashboard, group: 'GENERAL' },
    { label: 'Punto de venta', icon: ShoppingCart, group: 'OPERACIONES' },
    { label: 'Productos', icon: Package, group: 'OPERACIONES' },
    { label: 'Inventario', icon: Boxes, group: 'OPERACIONES' },
    { label: 'Clientes', icon: Users, group: 'RELACIONES' },
    { label: 'Facturación', icon: FileText, group: 'GESTIÓN' },
    { label: 'Informes', icon: FileChartColumn, group: 'GESTIÓN' },
    { label: 'Configuración', icon: Settings, group: 'SISTEMA' },
  ]
  const groups = [...new Set(nav.map(n => n.group))]

  return <div className="app-shell">
    <aside className={mobileNav ? 'sidebar open' : 'sidebar'}>
      <div className="brand"><div className="brand-mark"><Command size={20}/></div><div><strong>BUSINESS<span> SUITE</span></strong><small>WORKSPACE</small></div><button className="icon-btn mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <button className="workspace" onClick={() => { setEditingBusiness(true); setMobileNav(false) }}><div className="workspace-icon"><Store size={17}/></div><div className="workspace-copy"><strong>{businessName}</strong><small>Plan inicial · 1 sede</small></div><ChevronDown size={15}/></button>
      <nav>{groups.map(group => <div className="nav-group" key={group}><p>{group}</p>{nav.filter(n => n.group === group).map(item => <button key={item.label} className={section === item.label ? 'nav-item active' : 'nav-item'} onClick={() => { setSection(item.label); setMobileNav(false) }}><item.icon size={18}/><span>{item.label}</span>{item.label === 'Punto de venta' && <i className="nav-dot"/>}</button>)}</div>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><LifeBuoy size={17}/></div><strong>¿Necesitas ayuda?</strong><span>Estamos aquí para ayudarte.</span><button onClick={() => notify('Centro de ayuda: próximamente')}>Visitar centro de ayuda <ArrowUpRight size={13}/></button></div><div className="profile"><div className="avatar">UB</div><div><strong>Administrador</strong><small>Propietario</small></div><Ellipsis size={18} className="muted"/></div></div>
    </aside>
    {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Cerrar menú"/>}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="icon-btn menu-toggle" onClick={() => setMobileNav(true)}><Menu size={20}/></button><span className="breadcrumb">Workspace <span>/</span> <b>{section}</b></span></div><div className="top-actions"><div className={online ? 'sync-pill' : 'sync-pill offline'}>{online ? <Cloud size={14}/> : <WifiOff size={14}/>}<span>{online ? 'Modo local' : 'Sin conexión'}</span></div><button className="icon-btn notification" onClick={() => notify('No tienes notificaciones nuevas')}><Bell size={18}/><i/></button><div className="top-avatar">UB</div></div></header>
      <div className="page-content">
        <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> PANEL DE CONTROL</div><h1>{section === 'Resumen' ? 'Buenos días 👋' : section}</h1><p>{section === 'Resumen' ? 'Aquí tienes lo que está pasando en tu negocio hoy.' : 'Gestiona esta área de tu negocio desde un solo lugar.'}</p></div><div className="welcome-actions"><button className="button secondary" onClick={() => notify('Exportación de informes: próximamente')}><Download size={16}/> Exportar</button><button className="button primary" onClick={() => { setSection('Punto de venta'); setCart([]) }}><Plus size={17}/> Nueva venta</button></div></div>
        {section === 'Resumen' && <>
          <div className="metric-grid">
            <Metric icon={<Wallet size={18}/>} label="Ventas registradas" value={money(todayTotal)} change="+12,8%" trend="up" foot="Acumulado de demostración"/>
            <Metric icon={<ShoppingBag size={18}/>} label="Operaciones" value={String(sales.length)} change="+4,2%" trend="up" foot="Ventas guardadas localmente"/>
            <Metric icon={<Package size={18}/>} label="Productos activos" value={String(products.length)} change="Catálogo" trend="neutral" foot="Referencias registradas"/>
            <Metric icon={<Activity size={18}/>} label="Stock bajo" value={String(products.filter(p => p.stock < 10).length)} change="Revisar" trend="down" foot="Menos de 10 unidades"/>
          </div>
          <div className="dashboard-grid"><section className="panel sales-panel"><div className="panel-head"><div><h2>Actividad de ventas</h2><p>Últimas operaciones registradas</p></div><button className="text-button" onClick={() => setSection('Punto de venta')}>Ver punto de venta <ArrowUpRight size={14}/></button></div><div className="sales-chart"><div className="chart-y"><span>€ 60</span><span>€ 40</span><span>€ 20</span><span>€ 0</span></div><div className="chart-main"><div className="chart-grid"><i/><i/><i/><i/></div><svg viewBox="0 0 600 170" preserveAspectRatio="none" aria-label="Gráfico ilustrativo de actividad"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#6487f5" stopOpacity=".25"/><stop offset="100%" stopColor="#6487f5" stopOpacity="0"/></linearGradient></defs><path d="M0 132 C45 125 55 90 100 102 S160 130 200 88 S265 80 300 92 S355 42 400 62 S465 85 500 38 S555 52 600 18 L600 170 L0 170Z" fill="url(#area)"/><path d="M0 132 C45 125 55 90 100 102 S160 130 200 88 S265 80 300 92 S355 42 400 62 S465 85 500 38 S555 52 600 18" fill="none" stroke="#718cf4" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round"/></svg><div className="chart-x"><span>09:00</span><span>10:00</span><span>11:00</span><span>12:00</span><span>13:00</span><span>14:00</span></div></div></div><div className="chart-foot"><span><i className="legend-dot"/> Ventas del día</span><span>Vista de demostración</span></div></section>
          <section className="panel quick-panel"><div className="panel-head"><div><h2>Accesos rápidos</h2><p>Atajos para tu jornada</p></div><Sparkles size={18} className="sparkle"/></div><div className="quick-list"><Quick icon={<ShoppingCart/>} title="Nueva venta" desc="Registrar una operación" onClick={() => setSection('Punto de venta')}/><Quick icon={<Package/>} title="Añadir producto" desc="Ampliar tu catálogo" onClick={() => { setSection('Productos'); setShowAdd(true) }}/><Quick icon={<Users/>} title="Ver clientes" desc="Gestionar contactos" onClick={() => setSection('Clientes')}/><Quick icon={<FileChartColumn/>} title="Consultar informes" desc="Revisar el rendimiento" onClick={() => setSection('Informes')}/></div></section></div>
          <section className="panel recent-panel"><div className="panel-head"><div><h2>Últimas ventas</h2><p>Registro de actividad reciente</p></div><button className="text-button" onClick={() => setSection('Punto de venta')}>Ver todas <ArrowUpRight size={14}/></button></div><SalesTable sales={sales.slice(0,4)}/></section>
        </>}
        {section === 'Productos' && <section className="panel table-panel"><div className="panel-head"><div><h2>Catálogo de productos</h2><p>{products.length} referencias en tu catálogo local</p></div><button className="button primary" onClick={() => setShowAdd(true)}><Plus size={16}/> Añadir producto</button></div><div className="table-tools"><div className="searchbox"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar por nombre, SKU o categoría..."/></div><span className="muted small">Datos guardados en este dispositivo</span></div><div className="table-scroll"><table><thead><tr><th>PRODUCTO</th><th>SKU</th><th>CATEGORÍA</th><th>PRECIO</th><th>STOCK</th><th/></tr></thead><tbody>{filtered.map(p => <tr key={p.id}><td><div className="product-cell"><div className="product-thumb"><Package size={17}/></div><strong>{p.name}</strong></div></td><td className="muted">{p.sku}</td><td><span className="category-tag">{p.category}</span></td><td className="price">{money(p.price)}</td><td><span className={p.stock < 10 ? 'stock low' : 'stock'}>{p.stock} uds.</span></td><td><button className="icon-btn" onClick={() => saveProducts(products.filter(x => x.id !== p.id))}><X size={15}/></button></td></tr>)}</tbody></table>{!filtered.length && <div className="empty">No se encontraron productos.</div>}</div></section>}
        {section === 'Punto de venta' && <div className="pos-layout"><section className="panel catalog-panel"><div className="panel-head"><div><h2>Selecciona productos</h2><p>Se añadirán al ticket actual</p></div><span className="live-tag"><i/> CAJA ABIERTA</span></div><div className="pos-products">{products.map(p => <button className="pos-product" key={p.id} disabled={cart.filter(id => id === p.id).length >= p.stock || p.stock <= 0} onClick={() => addToCart(p)}><div className="pos-product-icon"><Package size={22}/></div><strong>{p.name}</strong><span>{money(p.price)}</span><small>{p.stock} disponibles</small></button>)}</div></section><section className="panel cart-panel"><div className="panel-head"><div><h2>Ticket actual</h2><p>{cart.length} artículos</p></div><button className="icon-btn" onClick={() => setCart([])}><X size={17}/></button></div><div className="cart-lines">{cart.map((id,i) => { const p = products.find(x => x.id === id); return p ? <div className="cart-line" key={i}><div><strong>{p.name}</strong><small>{money(p.price)}</small></div><button className="icon-btn" onClick={() => setCart(cart.filter((_,index) => index !== i))}><X size={14}/></button></div> : null })}{!cart.length && <div className="empty-cart"><ShoppingCart size={28}/><strong>Tu ticket está vacío</strong><span>Selecciona productos para comenzar.</span></div>}</div><div className="cart-total"><span>Total</span><strong>{money(cartTotal)}</strong></div><button className="button primary checkout" disabled={!cart.length} onClick={finishSale}><CreditCard size={17}/> Registrar pago en efectivo</button><p className="demo-note">Prototipo: no procesa pagos bancarios ni emite facturas fiscales.</p></section></div>}
        {section === 'Inventario' && <section className="panel table-panel"><div className="panel-head"><div><h2>Control de inventario</h2><p>Existencias actuales por referencia</p></div></div><div className="inventory-list">{products.map(p => <div className="inventory-row" key={p.id}><div className="product-thumb"><Package size={17}/></div><div className="inventory-name"><strong>{p.name}</strong><small>{p.sku}</small></div><div className="inventory-bar"><i style={{width: Math.min(100, p.stock) + '%'}}/></div><strong>{p.stock} uds.</strong><span className={p.stock < 10 ? 'stock low' : 'stock'}>{p.stock < 10 ? 'Stock bajo' : 'Disponible'}</span></div>)}</div></section>}
        {['Clientes','Facturación','Informes','Configuración'].includes(section) && <section className="panel coming-panel"><div className="coming-icon"><Zap size={24}/></div><h2>{section} está en construcción</h2><p>Este módulo forma parte de la arquitectura de Universal Business Suite. Lo incorporaremos por etapas, manteniendo la misma experiencia visual y los datos conectados.</p><button className="button secondary" onClick={() => setSection('Resumen')}>Volver al resumen</button></section>}
        <footer className="footer"><span>© 2026 Universal Business Suite</span><span><i className="footer-status"/> Prototipo local · v0.1.0</span><span>Hecho para simplificar negocios.</span></footer>
      </div>
    </main>
    {showAdd && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowAdd(false) }}><form className="modal" onSubmit={addProduct}><div className="modal-head"><div><h2>Nuevo producto</h2><p>Añade una referencia a tu catálogo.</p></div><button type="button" className="icon-btn" onClick={() => setShowAdd(false)}><X size={18}/></button></div><label>Nombre del producto<input autoFocus required value={newName} onChange={e => setNewName(e.target.value)} placeholder="Ej. Café cortado"/></label><label>Precio de venta (€)<input type="number" min="0" step="0.01" required value={newPrice} onChange={e => setNewPrice(e.target.value)}/></label><div className="modal-actions"><button type="button" className="button secondary" onClick={() => setShowAdd(false)}>Cancelar</button><button className="button primary" type="submit"><Plus size={16}/> Guardar producto</button></div></form></div>}
    {editingBusiness && <div className="modal-backdrop"><form className="modal" onSubmit={e => { e.preventDefault(); localStorage.setItem('ubs-business', businessName); setEditingBusiness(false); notify('Nombre del negocio actualizado') }}><div className="modal-head"><div><h2>Tu negocio</h2><p>Personaliza el espacio de trabajo.</p></div><button type="button" className="icon-btn" onClick={() => setEditingBusiness(false)}><X size={18}/></button></div><label>Nombre comercial<input value={businessName} onChange={e => setBusinessName(e.target.value)} required/></label><div className="modal-actions"><button type="button" className="button secondary" onClick={() => setEditingBusiness(false)}>Cancelar</button><button type="submit" className="button primary"><Check size={16}/> Guardar</button></div></form></div>}
    {notice && <div className="toast"><Check size={16}/>{notice}</div>}
  </div>
}

function Metric({icon,label,value,change,trend,foot}:{icon:React.ReactNode;label:string;value:string;change:string;trend:string;foot:string}) {
  return <section className="metric-card"><div className="metric-top"><div className="metric-icon">{icon}</div><span className={trend === 'up' ? 'trend up' : trend === 'down' ? 'trend down' : 'trend neutral'}>{trend === 'up' ? <ArrowUpRight size={13}/> : trend === 'down' ? <ArrowDownRight size={13}/> : null}{change}</span></div><span className="metric-label">{label}</span><strong className="metric-value">{value}</strong><small>{foot}</small></section>
}
function Quick({icon,title,desc,onClick}:{icon:React.ReactNode;title:string;desc:string;onClick:()=>void}) {
  return <button className="quick-item" onClick={onClick}><div className="quick-icon">{icon}</div><div><strong>{title}</strong><span>{desc}</span></div><ArrowUpRight size={15} className="quick-arrow"/></button>
}
function SalesTable({sales}:{sales:Sale[]}) {
  return <div className="table-scroll"><table><thead><tr><th>OPERACIÓN</th><th>HORA</th><th>MÉTODO</th><th>ESTADO</th><th className="right">TOTAL</th></tr></thead><tbody>{sales.map(s => <tr key={s.id}><td><strong>Venta #{s.id}</strong></td><td className="muted">{s.time}</td><td>{s.method}</td><td><span className="paid"><Check size={12}/> Registrada</span></td><td className="right price">{money(s.total)}</td></tr>)}</tbody></table></div>
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      // The app remains usable when service workers are unavailable.
    })
  })
}
