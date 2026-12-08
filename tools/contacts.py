"""Append a short 'Who to contact?' note to the last page of every chapter (except 2 – the contacts
page itself – and the change log). Idempotent: <!--contact--> ... <!--/contact--> blocks are rebuilt."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'content-src')
B, E = '<!--contact-->', '<!--/contact-->'
SUP = '<a href="mailto:customer.support@bankart.si">customer.support@bankart.si</a>'
# (chapter, doc or '*') -> (sl, en)
N = {
 ('1', '*'): ('Vprašanja o pogodbi in o tem, katere plačilne metode in storitve lahko uporabljate, naslovite na svojo banko. Tehnična vprašanja naslovite na Bankartovo podporo: ' + SUP + '.',
              'Address questions about the contract and about which payment methods and services you can use to your bank. Address technical questions to Bankart support: ' + SUP + '.'),
 ('3', '*'): ('Težave s prijavo v portal ali s prejetimi podatki za povezavo: Bankartova podpora, ' + SUP + '.',
              'Problems logging in to the portal or with the connection data received: Bankart support, ' + SUP + '.'),
 ('3', 'flikc'): ('Težave z računom na Developer portalu, naročnino na API ali Hash Key: Bankartova podpora, ' + SUP + '.',
                  'Problems with the Developer portal account, API subscription or Hash Key: Bankart support, ' + SUP + '.'),
 ('4', '*'): ('Tehnična vprašanja o integraciji: Bankartova podpora, ' + SUP + ' (delovni dnevi med 8:00 in 15:00).',
              'Technical questions about the integration: Bankart support, ' + SUP + ' (working days between 8:00 and 15:00).'),
 ('5', '*'): ('Nepričakovani statusi ali napake: pišite na ' + SUP + ' in navedite ID transakcije, datum in čas ter okolje.',
              'Unexpected statuses or errors: write to ' + SUP + ' and include the transaction ID, the date and time, and the environment.'),
 ('5', 'flikc'): ('Nepričakovani statusi ali napake: pišite na ' + SUP + ' in navedite <code>merchantTransactionId</code>, <code>paymentId</code>, datum in čas ter okolje.',
                  'Unexpected statuses or errors: write to ' + SUP + ' and include the <code>merchantTransactionId</code>, <code>paymentId</code>, the date and time, and the environment.'),
 ('6', '*'): ('Testni podatki in nepričakovani odgovori v testnem okolju: Bankartova podpora, ' + SUP + '.',
              'Test data and unexpected responses in the test environment: Bankart support, ' + SUP + '.'),
 ('7', '*'): ('Prehod v produkcijo uskladite z Bankartovo podporo (' + SUP + '), pogodbena vprašanja pa s svojo banko.',
              'Agree the move to production with Bankart support (' + SUP + ') and contract questions with your bank.'),
 ('8', '*'): ('Dostop uporabnikov, vračila in pregled transakcij: Bankartova podpora, ' + SUP + '.',
              'User access, refunds and transaction overview: Bankart support, ' + SUP + '.'),
 ('8', 'flikc'): ('Vprašanja o stanju posameznega plačila: Bankartova podpora, ' + SUP + ' – navedite <code>merchantTransactionId</code> in <code>paymentId</code>.',
                  'Questions about the status of a payment: Bankart support, ' + SUP + ' – include the <code>merchantTransactionId</code> and <code>paymentId</code>.'),
 ('9', 'card'): ('Omogočanje storitve Pay by Link uredite s svojo banko, tehnična vprašanja naslovite na ' + SUP + '.',
                 'Arrange enabling the Pay by Link service with your bank; address technical questions to ' + SUP + '.'),
 ('10', 'card'): ('Omogočanje storitve Pay by Link uredite s svojo banko, tehnična vprašanja naslovite na ' + SUP + '.',
                  'Arrange enabling the Pay by Link service with your bank; address technical questions to ' + SUP + '.'),
 ('9', 'flikc'): ('Uporabo soglasij in Flik Express plačil predhodno uskladite s svojo banko, tehnična vprašanja naslovite na ' + SUP + '.',
                  'Agree the use of consents and Flik Express payments with your bank in advance; address technical questions to ' + SUP + '.'),
}
H = {'sl': ('Kam se obrniti?', 'Vsi kontakti'), 'en': ('Who to contact?', 'All contacts')}
n = 0
for doc in ('card', 'flik', 'flikc'):
    for L in ('sl', 'en'):
        d = os.path.join(SRC, f'{doc}-{L}')
        meta = json.load(open(os.path.join(d, 'meta.json'), encoding='utf-8'))
        cpage = next(p for c in meta['chapters'] for p in c['pages'] if p['id'] == 'contacts')
        for f in os.listdir(d):
            if f.endswith('.html'):
                p = os.path.join(d, f); s = open(p, encoding='utf-8').read()
                t = re.sub(r'\n?' + re.escape(B) + '.*?' + re.escape(E) + r'\n?', '', s, flags=re.S)
                if t != s: open(p, 'w', encoding='utf-8').write(t)
        for c in meta['chapters']:
            txt = N.get((c['num'], doc)) or N.get((c['num'], '*'))
            if not c['num'] or not txt: continue
            p = os.path.join(d, c['pages'][-1]['id'] + '.html')
            h, a = H[L]
            block = (f'{B}<div class="callout contact"><p><strong>{h}</strong> {txt[0 if L == "sl" else 1]} '
                     f'{a}: <a data-to="contacts">{cpage["num"]} {cpage["title"]}</a>.</p></div>{E}\n')
            s = open(p, encoding='utf-8').read().rstrip('\n') + '\n'
            open(p, 'w', encoding='utf-8').write(s + block); n += 1
print('contact notes:', n)
