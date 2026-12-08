# -*- coding: utf-8 -*-
"""Monta o site estático da Salgado & Basílio (sem dependências).

Uso:  python tools/build.py

1. Gera as páginas internas (áreas, contato, conhecimento) a partir de tools/conteudo_areas.py.
2. Injeta as partes comuns (partials/*.html) entre os marcadores <!-- @inc nome --> ... <!-- /@inc nome -->
   em todas as páginas, marcando o link da página atual com aria-current.
3. Escreve sitemap.xml e robots.txt.

GitHub Pages: caminhos e metadados usam o subcaminho do repositório, e o
domínio público é usado para canonical, og:url, dados estruturados e sitemap.
"""
import datetime
import html
import json
import os
import re
import sys
from urllib.parse import quote

sys.path.insert(0, os.path.dirname(__file__))
from conteudo_areas import AREAS, POSTS, POST_ORDER, FAQ_GERAL, WA_INSS, WA_ADM  # noqa: E402

SITE_URL = 'https://altiveagencia.github.io/site-adv'
SITE_BASE_PATH = '/site-adv'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME = 'Salgado & Basílio Advocacia e Consultoria'
TODAY = datetime.date.today().isoformat()
WA_MSG_GERAL = 'Olá, gostaria de falar com a equipe da Salgado & Basílio.'

esc = html.escape


def url(path):
    return (SITE_URL.rstrip('/') + path) if SITE_URL else path


def base_path(path):
    if not SITE_BASE_PATH or not path.startswith('/') or path.startswith('//'):
        return path
    if path == SITE_BASE_PATH or path.startswith(SITE_BASE_PATH + '/'):
        return path
    return SITE_BASE_PATH + path


def rewrite_root_urls(text):
    def rewrite(match):
        name, value = match.group('name', 'value')
        if name == 'srcset':
            value = re.sub(
                r'(^|,\s*)(/)(?!/)',
                lambda item: item.group(1) + SITE_BASE_PATH + '/',
                value,
            )
        else:
            value = base_path(value)
        return match.group('prefix') + name + '="' + value + '"'

    return re.sub(
        r'(?P<prefix>\s)(?P<name>href|src|srcset|content)="(?P<value>[^"]*)"',
        rewrite,
        text,
    )


def wa(num, msg):
    return f'https://wa.me/{num}?text={quote(msg, safe="")}'


def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()


def write(p, text):
    full = os.path.join(ROOT, p)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


def ld(obj):
    return '  <script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False) + '</script>\n'


ORG = {'@type': 'LegalService', '@id': url('/') + '#escritorio', 'name': NAME, 'url': url('/')}


def crumbs_ld(items):
    return {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': url(p)} for i, (n, p) in enumerate(items)]}


def faq_ld(faqs):
    return {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faqs]}


# ---------------------------------------------------------------- cabeça
def head(title, desc, path, lds=(), og_title=None):
    full_title = f'{title} | Salgado &amp; Basílio'
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{full_title}</title>
  <meta name="description" content="{esc(desc)}">
  <meta name="theme-color" content="#FAF9F6">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="{url(path)}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="Salgado &amp; Basílio Advocacia e Consultoria">
  <meta property="og:title" content="{esc(og_title or title)}">
  <meta property="og:description" content="{esc(desc)}">
  <meta property="og:url" content="{url(path)}">
  <meta property="og:image" content="{url('/assets/img/og-image.jpg')}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/cormorant-garamond-latin-500-normal.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/manrope-latin-400-normal.woff2" crossorigin>
  <link rel="stylesheet" href="/css/site.css">
  <script>(function(d){{d.classList.add('js','pg');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){{d.classList.add('motion','no-pre');try{{if(sessionStorage.getItem('sb-pt')){{sessionStorage.removeItem('sb-pt');d.classList.add('pt-in')}}}}catch(e){{}}setTimeout(function(){{if(!window.gsap)d.classList.remove('motion')}},3000)}}}})(document.documentElement)</script>
{''.join(ld(x) for x in lds)}</head>'''


def body_open(cls):
    return f'''<body class="{cls}">
  <!-- @inc sprite --><!-- /@inc sprite -->

  <a class="skip" href="#conteudo">Pular para o conteúdo</a>

  <!-- @inc header --><!-- /@inc header -->

  <main id="conteudo">
'''


BODY_CLOSE = '''  </main>

  <!-- @inc footer --><!-- /@inc footer -->

  <script src="/js/vendor/gsap.min.js" defer></script>
  <script src="/js/vendor/ScrollTrigger.min.js" defer></script>
  <script src="/js/site.js" defer></script>
</body>
</html>
'''


def crumbs_html(items):
    lis = ''.join(f'<li><a href="{p}">{esc(n)}</a></li>' for n, p in items[:-1])
    return f'<nav class="crumbs" aria-label="Você está em"><ol>{lis}<li aria-current="page">{esc(items[-1][0])}</li></ol></nav>'


def arrow():
    return '<svg aria-hidden="true"><use href="#i-arrow"/></svg>'


def faq_html(faqs, title='Perguntas <em>frequentes</em>', lead=None, fid='perguntas'):
    items = '\n'.join(f'''          <details class="faq-item rv">
            <summary><span class="faq-q">{esc(q)}</span><span class="faq-ico" aria-hidden="true"></span></summary>
            <div class="faq-a"><p>{esc(a)}</p></div>
          </details>''' for q, a in faqs)
    lead_html = f'\n          <p class="sec-lead rv">{lead}</p>' if lead else ''
    return f'''    <section class="faq pg-faq" id="{fid}" aria-labelledby="{fid}-t">
      <div class="wrap faq-grid">
        <div class="sec-head faq-head">
          <p class="eyebrow rv">Perguntas frequentes</p>
          <h2 class="h2 rv" id="{fid}-t">{title}</h2>{lead_html}
        </div>
        <div class="faq-list">
{items}
        </div>
      </div>
    </section>
'''


def post_card(key, n, with_area=True, heading='h3', compact=False):
    p = POSTS[key]
    area = next(a for a in AREAS if a['slug'] == p['area'])
    area_link = f'<a class="post-area" href="/areas/{area["slug"]}/">{esc(area["title"])}</a>' if with_area else ''
    return f'''          <article class="post rv">
            <p class="post-meta"><span class="post-n">{n:02d}</span><span>{esc(p['cat'])}</span></p>
            <{heading} class="post-title">{esc(p['title'])}</{heading}>
{'' if compact else f'''            <p class="post-sum">{esc(p['summary'])}</p>
            <p class="post-src">{esc(p['source'])}</p>'''}
            <div class="post-foot">
              <a class="post-link" href="{p['url']}" target="_blank" rel="noopener">Ler a publicação original<span class="sr"> (abre o Instagram)</span><svg aria-hidden="true"><use href="#i-out"/></svg></a>
              {area_link}
            </div>
          </article>'''


# ---------------------------------------------------------------- blocos das áreas
def block_html(b):
    bid, title = b['id'], b.get('title')
    t = b['type']
    intro = f'<p class="blk-intro">{esc(b["intro"])}</p>' if b.get('intro') else ''
    if t == 'callout':
        return f'''        <aside class="blk blk-callout rv" id="{bid}">
          <p class="callout-label">{esc(b['label'])}</p>
          <p class="callout-text">{esc(b['text'])}</p>
        </aside>
'''
    h = f'<h2 class="blk-title rv">{title}</h2>'
    if t == 'list':
        inner = '<ul class="blk-list">' + ''.join(f'<li class="rv">{esc(i)}</li>' for i in b['items']) + '</ul>'
    elif t == 'check':
        inner = '<ul class="blk-check">' + ''.join(f'<li class="rv">{esc(i)}</li>' for i in b['items']) + '</ul>'
    elif t == 'defs':
        inner = '<dl class="blk-defs">' + ''.join(f'<div class="rv"><dt>{esc(k)}</dt><dd>{esc(v)}</dd></div>' for k, v in b['items']) + '</dl>'
    elif t == 'steps':
        inner = '<ol class="blk-steps">' + ''.join(
            f'<li class="rv"><span class="step-n" aria-hidden="true">{i + 1:02d}</span><div><h3>{esc(k)}</h3><p>{esc(v)}</p></div></li>'
            for i, (k, v) in enumerate(b['items'])) + '</ol>'
    elif t == 'table':
        hd = ''.join(f'<th scope="col">{esc(c)}</th>' for c in b['head'])
        rows = ''.join(f'<tr><th scope="row">{esc(a)}</th><td>{esc(c)}</td></tr>' for a, c in b['rows'])
        inner = f'<div class="blk-table rv"><table><thead><tr>{hd}</tr></thead><tbody>{rows}</tbody></table></div>'
    else:
        raise ValueError(t)
    return f'''        <section class="blk blk--{t}" id="{bid}" aria-labelledby="{bid}-t">
          {h.replace('<h2 ', f'<h2 id="{bid}-t" ')}
          {intro}
          {inner}
        </section>
'''


def area_page(a, i):
    path = f'/areas/{a["slug"]}/'
    crumbs = [('Início', '/'), ('Áreas de atuação', '/areas/'), (a['title'], path)]
    service = {'@context': 'https://schema.org', '@type': 'Service', 'name': a['title'], 'serviceType': a['title'],
               'description': a['seo_desc'], 'provider': ORG, 'areaServed': {'@type': 'Country', 'name': 'Brasil'}, 'url': url(path)}
    out = head(a['seo_title'], a['seo_desc'], path, [service, crumbs_ld(crumbs), faq_ld(a['faqs'])])
    out += body_open('page page-area')
    toc = ''.join(f'<li><a href="#{b["id"]}">{esc(b["toc"])}</a></li>' for b in a['blocks'] if b.get('toc'))
    toc += '<li><a href="#quem-acompanha">Quem acompanha</a></li><li><a href="#perguntas">Perguntas frequentes</a></li>'
    wa_link = wa(a['wa'], a['wa_msg'])
    channel = 'Servidor público · (82) 98847-9139' if a['wa'] == WA_ADM else 'Benefícios do INSS · (82) 98831-5792'
    out += f'''    <header class="pg-hero">
      <div class="wrap">
        {crumbs_html(crumbs)}
        <p class="eyebrow pg-eyebrow">{esc(a['group'])}</p>
        <h1 class="pg-title">{a['h1']}</h1>
        <p class="pg-lead">{esc(a['lead'])}</p>
        <div class="pg-ctas">
          <a class="btn btn-solid" href="{wa_link}" target="_blank" rel="noopener"><span>{esc(a['cta'])}</span><svg aria-hidden="true"><use href="#i-wa"/></svg></a>
          <a class="link-u" href="#perguntas">Perguntas frequentes</a>
        </div>
      </div>
      <span class="pg-num" aria-hidden="true">{a['num']}</span>
    </header>

    <div class="wrap pg-body">
      <nav class="pg-toc" aria-label="Nesta página">
        <p class="pg-toc-h">Nesta página</p>
        <ol>{toc}</ol>
      </nav>
      <div class="pg-main">
'''
    out += ''.join(block_html(b) for b in a['blocks'])
    # quem acompanha
    people = ''.join(f'''          <li class="who rv"><p><strong>{esc(n)}</strong><span>{esc(r)}</span></p></li>''' for n, r, _img in a['people'])
    out += f'''        <section class="blk blk-who" id="quem-acompanha" aria-labelledby="quem-acompanha-t">
          <h2 class="blk-title rv" id="quem-acompanha-t">Quem <em>acompanha</em></h2>
          <ul class="who-list">
{people}
          </ul>
          <a class="link-u rv" href="/#equipe">Conhecer a equipe</a>
        </section>
'''
    if a['posts']:
        out += f'''        <section class="blk blk-posts" id="publicacoes" aria-labelledby="publicacoes-t">
          <h2 class="blk-title rv" id="publicacoes-t">Do nosso <em>conhecimento</em></h2>
          <div class="post-grid post-grid-tight">
{chr(10).join(post_card(k, POST_ORDER.index(k) + 1, with_area=False) for k in a['posts'])}
          </div>
        </section>
'''
    out += '      </div>\n    </div>\n\n'
    out += faq_html(a['faqs'])
    # chamada final
    out += f'''
    <section class="pg-cta" aria-labelledby="cta-t">
      <div class="wrap pg-cta-in">
        <div>
          <p class="eyebrow eyebrow-light rv">Próximo passo</p>
          <h2 class="contact-title rv" id="cta-t">Conte o seu caso. <em>A análise vem antes de qualquer pedido.</em></h2>
        </div>
        <div class="pg-cta-side rv">
          <a class="btn btn-gold" href="{wa_link}" target="_blank" rel="noopener"><span>{esc(a['cta'])}</span><svg aria-hidden="true"><use href="#i-wa"/></svg></a>
          <p class="pg-cta-note">{esc(channel)}</p>
          <a class="link-u link-light" href="/#seu-caso">Ainda em dúvida? Responda três perguntas</a>
        </div>
      </div>
    </section>
'''
    # outras áreas
    others = [x for x in AREAS if x['slug'] != a['slug']]
    lis = ''.join(f'<li><a href="/areas/{x["slug"]}/"><span>{x["num"]}</span>{esc(x["title"])}{arrow()}</a></li>' for x in others)
    out += f'''
    <nav class="pg-others" aria-labelledby="outras-t">
      <div class="wrap">
        <p class="eyebrow" id="outras-t">Outras áreas</p>
        <ul>{lis}</ul>
      </div>
    </nav>
'''
    out += BODY_CLOSE
    write(f'areas/{a["slug"]}/index.html', out)
    return path


def areas_hub():
    path = '/areas/'
    crumbs = [('Início', '/'), ('Áreas de atuação', path)]
    desc = 'Direito Previdenciário — aposentadorias, benefícios por incapacidade, BPC/LOAS, pensão por morte, salário-maternidade, revisões e planejamento — e Direito Administrativo para servidores públicos.'
    lst = {'@context': 'https://schema.org', '@type': 'ItemList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': a['title'], 'url': url(f'/areas/{a["slug"]}/')} for i, a in enumerate(AREAS)]}
    out = head('Áreas de atuação: Direito Previdenciário e do Servidor Público', desc, path, [crumbs_ld(crumbs), lst])
    out += body_open('page page-hub')
    out += f'''    <header class="pg-hero">
      <div class="wrap">
        {crumbs_html(crumbs)}
        <p class="eyebrow pg-eyebrow">Áreas de atuação</p>
        <h1 class="pg-title">Do pedido no INSS <em>à ação judicial.</em></h1>
        <p class="pg-lead">Direito Previdenciário, na via administrativa e na Justiça, e Direito Administrativo para servidores públicos. Cada área tem uma página com as situações mais comuns, o que acompanhamos e as perguntas que mais ouvimos.</p>
        <div class="pg-ctas">
          <a class="link-u" href="/#seu-caso">Não sabe em qual se encaixa? Responda três perguntas</a>
        </div>
      </div>
    </header>
'''
    for group in ('Direito Previdenciário', 'Direito Administrativo'):
        rows = ''.join(f'''          <li class="hub-row rv">
            <a href="/areas/{a['slug']}/">
              <span class="hub-n">{a['num']}</span>
              <h3 class="hub-title">{esc(a['title'])}</h3>
              <p class="hub-desc">{esc(a['short'])}</p>
              <span class="hub-go" aria-hidden="true">{arrow()}</span>
            </a>
          </li>
''' for a in AREAS if a['group'] == group)
        gid = 'previdenciario' if group.startswith('Direito P') else 'administrativo'
        out += f'''
    <section class="hub-group" aria-labelledby="{gid}">
      <div class="wrap">
        <h2 class="hub-group-h rv" id="{gid}">{group}</h2>
        <ul class="hub-list">
{rows}        </ul>
      </div>
    </section>
'''
    out += f'''
    <section class="pg-cta" aria-labelledby="cta-t">
      <div class="wrap pg-cta-in">
        <div>
          <p class="eyebrow eyebrow-light rv">Dois canais</p>
          <h2 class="contact-title rv" id="cta-t">Cada frente tem <em>o seu atendimento.</em></h2>
        </div>
        <div class="pg-cta-side rv">
          <a class="btn btn-gold" href="{wa(WA_INSS, 'Olá, quero falar sobre um benefício do INSS.')}" target="_blank" rel="noopener"><span>Benefícios do INSS</span><svg aria-hidden="true"><use href="#i-wa"/></svg></a>
          <a class="btn btn-line btn-line-light" href="{wa(WA_ADM, 'Olá, sou servidor(a) público(a) e quero falar sobre os meus direitos.')}" target="_blank" rel="noopener"><span>Servidor público</span><svg aria-hidden="true"><use href="#i-wa"/></svg></a>
        </div>
      </div>
    </section>
'''
    out += BODY_CLOSE
    write('areas/index.html', out)
    return path


def conhecimento():
    path = '/conhecimento/'
    crumbs = [('Início', '/'), ('Conhecimento', path)]
    desc = 'Publicações do escritório sobre mudanças nas regras do INSS, decisões dos tribunais e direitos do servidor público: perícia, PPP, Tema 1070/STJ e progressão de servidores.'
    lst = {'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': 'Conhecimento', 'url': url(path), 'publisher': ORG,
           'hasPart': [{'@type': 'SocialMediaPosting', 'headline': POSTS[k]['title'], 'url': POSTS[k]['url'], 'about': POSTS[k]['cat']} for k in POST_ORDER]}
    out = head('Conhecimento: publicações sobre INSS e servidor público', desc, path, [crumbs_ld(crumbs), lst])
    out += body_open('page page-knowledge')
    cats = []
    for k in POST_ORDER:
        if POSTS[k]['cat'] not in cats:
            cats.append(POSTS[k]['cat'])
    out += f'''    <header class="pg-hero">
      <div class="wrap">
        {crumbs_html(crumbs)}
        <p class="eyebrow pg-eyebrow">Conhecimento</p>
        <h1 class="pg-title">O que muda nas regras — <em>e o que isso significa para você.</em></h1>
        <p class="pg-lead">Publicações do escritório sobre alterações nas normas do INSS, decisões dos tribunais superiores e direitos do servidor público. Cada texto indica a fonte; o conteúdo completo está na publicação original.</p>
        <ul class="pg-tags" aria-label="Temas">{''.join(f'<li>{esc(c)}</li>' for c in cats)}</ul>
      </div>
    </header>

    <section class="knowledge-list" aria-label="Publicações">
      <div class="wrap">
        <div class="post-grid">
{chr(10).join(post_card(k, i + 1, heading='h2') for i, k in enumerate(POST_ORDER))}
        </div>
        <p class="knowledge-more rv">Acompanhe as próximas publicações no <a class="link-u" href="https://www.instagram.com/salgadoebasilioadv/" target="_blank" rel="noopener">Instagram do escritório</a></p>
      </div>
    </section>
'''
    out += BODY_CLOSE
    write('conhecimento/index.html', out)
    return path


def contato():
    path = '/contato/'
    crumbs = [('Início', '/'), ('Contato', path)]
    desc = 'Fale com a Salgado & Basílio pelo WhatsApp: benefícios do INSS (82) 98831-5792 e servidor público (82) 98847-9139. Escritórios em Maceió-AL e Santarém-PA e atendimento a distância em todo o Brasil.'
    org = {'@context': 'https://schema.org', **ORG, 'email': 'salgadoebasilio@gmail.com', 'telephone': '+55 82 98831-5792',
           'contactPoint': [
               {'@type': 'ContactPoint', 'telephone': '+55 82 98831-5792', 'contactType': 'customer service', 'areaServed': 'BR', 'availableLanguage': 'Portuguese', 'name': 'Benefícios do INSS'},
               {'@type': 'ContactPoint', 'telephone': '+55 82 98847-9139', 'contactType': 'customer service', 'areaServed': 'BR', 'availableLanguage': 'Portuguese', 'name': 'Servidor público'}]}
    out = head('Contato: WhatsApp, e-mail e escritórios em Maceió e Santarém', desc, path, [crumbs_ld(crumbs), org, faq_ld(FAQ_GERAL)])
    out += body_open('page page-contact')
    out += f'''    <section class="contact pg-contact" aria-labelledby="contact-title">
      <div class="wrap">
        {crumbs_html(crumbs).replace('class="crumbs"', 'class="crumbs crumbs-light"')}
        <div class="contact-head">
          <p class="eyebrow eyebrow-light">Contato</p>
          <h1 class="contact-title" id="contact-title">Conte o seu caso. <em>Respondemos pelo WhatsApp.</em></h1>
          <p class="contact-note">Atendemos presencialmente em Maceió e em Santarém, e a distância em todo o Brasil. Cada frente tem o seu canal: benefícios do INSS e servidor público.</p>
        </div>

        <div class="contact-grid">
          <ul class="channels rv">
            <li><a href="{wa(WA_INSS, WA_MSG_GERAL)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg><span><small>Benefícios do INSS</small>(82) 98831-5792</span></a></li>
            <li><a href="{wa(WA_ADM, 'Olá, sou servidor(a) público(a) e quero falar sobre os meus direitos.')}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg><span><small>Servidor público</small>(82) 98847-9139</span></a></li>
            <li><a href="mailto:salgadoebasilio@gmail.com"><svg aria-hidden="true"><use href="#i-mail"/></svg><span><small>E-mail</small>salgadoebasilio@gmail.com</span></a></li>
            <li><a href="https://maps.app.goo.gl/mYt342pDMRe2QLfa9" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-pin"/></svg><span><small>Escritório · ver no mapa</small>Maceió, Alagoas</span></a></li>
            <li><a href="https://maps.google.com/maps/place//data=!4m2!3m1!1s0x9288f9278ca5900f:0x6277d872f178c92a" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-pin"/></svg><span><small>Escritório · ver no mapa</small>Santarém, Pará</span></a></li>
          </ul>

          <form class="form rv" data-contact-form novalidate>
            <p class="form-title">Prefere escrever aqui?</p>
            <p class="form-note">Ao enviar, o WhatsApp abre com a sua mensagem pronta, já direcionada ao número da área escolhida. Nada é enviado sem a sua confirmação.</p>
            <div class="field">
              <label for="cf-nome">Seu nome</label>
              <input id="cf-nome" name="nome" type="text" autocomplete="name" required aria-describedby="cf-nome-err">
              <p class="field-err" id="cf-nome-err" hidden>Informe o seu nome.</p>
            </div>
            <div class="field">
              <label for="cf-area">Assunto</label>
              <select id="cf-area" name="area" required aria-describedby="cf-area-err">
                <option value="">Selecione</option>
                <option value="Aposentadoria">Aposentadoria</option>
                <option value="Benefício por incapacidade / perícia">Benefício por incapacidade / perícia</option>
                <option value="BPC/LOAS">BPC/LOAS</option>
                <option value="Pensão por morte ou salário-maternidade">Pensão por morte ou salário-maternidade</option>
                <option value="Revisão ou planejamento">Revisão ou planejamento</option>
                <option value="Servidor público" data-num="{WA_ADM}">Servidor público</option>
              </select>
              <p class="field-err" id="cf-area-err" hidden>Escolha um assunto.</p>
            </div>
            <div class="field">
              <label for="cf-msg">Conte brevemente o seu caso <span>(opcional)</span></label>
              <textarea id="cf-msg" name="mensagem" rows="3"></textarea>
            </div>
            <button class="btn btn-gold btn-block" type="submit"><span>Enviar pelo WhatsApp</span><svg aria-hidden="true"><use href="#i-wa"/></svg></button>
            <p class="form-legal">Ao usar o formulário, você concorda com a <a href="/privacidade.html">política de privacidade</a>.</p>
          </form>
        </div>
      </div>
    </section>

'''
    out += faq_html(FAQ_GERAL, title='O que as pessoas perguntam <em>antes de falar com a gente</em>',
                    lead='Respostas gerais. Cada caso depende dos documentos e do histórico de contribuições — por isso a análise vem antes de qualquer pedido.')
    out += BODY_CLOSE
    write('contato/index.html', out)
    return path


# ---------------------------------------------------------------- partes comuns
def page_path(rel):
    rel = rel.replace('\\', '/')
    if rel == 'index.html':
        return '/'
    if rel.endswith('/index.html'):
        return '/' + rel[:-len('index.html')]
    return '/' + rel


def mark_current(chunk, path):
    def fix(m):
        tag, href = m.group(0), m.group(1)
        if '#' in href or 'aria-current' in tag:
            return tag
        if href == path:
            return tag.replace('<a ', '<a aria-current="page" ', 1)
        if href != '/' and href.endswith('/') and path.startswith(href):
            return tag.replace('<a ', '<a aria-current="true" ', 1)   # secção que contém a página
        return tag
    return re.sub(r'<a href="([^"]+)"[^>]*>', fix, chunk)


def inject(rel, parts):
    full = os.path.join(ROOT, rel)
    with open(full, encoding='utf-8') as f:
        text = f.read()
    path = page_path(rel)
    for name, chunk in parts.items():
        pat = re.compile(r'<!-- @inc ' + name + r' -->.*?<!-- /@inc ' + name + r' -->', re.S)
        if not pat.search(text):
            continue
        text = pat.sub(lambda m: f'<!-- @inc {name} -->\n' + mark_current(chunk, path).rstrip('\n') + f'\n  <!-- /@inc {name} -->', text)
    # canonical / og:url da página inicial e da privacidade
    text = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url(path)}">', text)
    text = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url(path)}">', text)
    text = rewrite_root_urls(text)
    with open(full, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


def home_parts():
    cards = '\n'.join(post_card(k, i + 1, with_area=False, compact=True) for i, k in enumerate(POST_ORDER))
    posts = f'        <div class="post-grid post-grid-home">\n{cards}\n        </div>'
    org = {'@context': 'https://schema.org', **ORG,
           'description': 'Escritório de advocacia com atuação em Direito Previdenciário e Direito Administrativo.',
           'email': 'salgadoebasilio@gmail.com', 'telephone': '+55 82 98831-5792',
           'image': url('/assets/img/og-image.jpg'), 'logo': url('/assets/img/icone-512.png'),
           'areaServed': {'@type': 'Country', 'name': 'Brasil'},
           'knowsAbout': ['Direito Previdenciário', 'Direito Administrativo', 'Aposentadoria', 'BPC/LOAS', 'Benefícios por incapacidade', 'Pensão por morte', 'Salário-maternidade', 'Servidor público'],
           'sameAs': ['https://www.instagram.com/salgadoebasilioadv/', 'https://www.facebook.com/profile.php?id=100010718434900'],
           'location': [
               {'@type': 'Place', 'name': 'Escritório Maceió', 'address': {'@type': 'PostalAddress', 'addressLocality': 'Maceió', 'addressRegion': 'AL', 'addressCountry': 'BR'}},
               {'@type': 'Place', 'name': 'Escritório Santarém', 'address': {'@type': 'PostalAddress', 'addressLocality': 'Santarém', 'addressRegion': 'PA', 'addressCountry': 'BR'}}],
           'employee': [
               {'@type': 'Person', 'name': 'Mara Salgado', 'jobTitle': 'Advogada previdenciarista, sócia administradora'},
               {'@type': 'Person', 'name': 'Délcio Salgado', 'jobTitle': 'Advogado previdenciarista'},
               {'@type': 'Person', 'name': 'José Basílio', 'jobTitle': 'Advogado previdenciarista'}],
           'hasOfferCatalog': {'@type': 'OfferCatalog', 'name': 'Áreas de atuação', 'itemListElement': [
               {'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': a['title'], 'url': url(f'/areas/{a["slug"]}/')}} for a in AREAS]}}
    site = {'@context': 'https://schema.org', '@type': 'WebSite', 'name': NAME, 'url': url('/'), 'inLanguage': 'pt-BR', 'publisher': {'@id': ORG['@id']}}
    return {'home-posts': posts, 'ld-home': (ld(org) + ld(site)).rstrip('\n').lstrip()}


def main():
    pages = ['/']
    pages.append(areas_hub())
    for i, a in enumerate(AREAS):
        pages.append(area_page(a, i))
    pages.append(conhecimento())
    pages.append(contato())
    pages.append('/privacidade.html')

    parts = {n: read(f'partials/{n}.html') for n in ('sprite', 'header', 'footer')}
    parts.update(home_parts())
    files = ['index.html', 'privacidade.html', 'areas/index.html', 'conhecimento/index.html', 'contato/index.html'] + \
            [f'areas/{a["slug"]}/index.html' for a in AREAS]
    for rel in files:
        inject(rel, parts)

    origin = SITE_URL.rstrip('/') or 'https://DOMINIO-A-DEFINIR'
    prio = {'/': '1.0', '/areas/': '0.9', '/contato/': '0.8', '/conhecimento/': '0.6', '/privacidade.html': '0.2'}
    urls = ''.join(f'  <url><loc>{origin}{p}</loc><lastmod>{TODAY}</lastmod><priority>{prio.get(p, "0.8")}</priority></url>\n' for p in pages)
    write('sitemap.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
    robots = 'User-agent: *\nAllow: /\nDisallow: /partials/\nDisallow: /tools/\nDisallow: /referencia/\n'
    if SITE_URL:   # o endereço do sitemap tem de ser absoluto: só entra quando o domínio existir
        robots += f'\nSitemap: {origin}/sitemap.xml\n'
    write('robots.txt', robots)
    if not SITE_URL:
        print('AVISO: SITE_URL vazio — canonical relativo e sitemap com DOMINIO-A-DEFINIR.')
    print('ok:', len(pages), 'páginas')


if __name__ == '__main__':
    main()
