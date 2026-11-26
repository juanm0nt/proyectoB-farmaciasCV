# Modelo económico de la Capa de Confianza (Propuesta Financiera, docs/07).
# Ejecutar: python3 docs/modelo_economico.py  — imprime todas las cifras usadas en la propuesta y la presentación.
# Todos los montos son estimaciones referenciales en pesos chilenos (CLP); los supuestos están en docs/07-propuesta-financiera.md.
UTM=72440; USD=1000  # UTM nov-2026 (SII); dólar redondeado (observado ~$1.002 al 19-nov-2026)
M=1_000_000
# ---- Costos (CLP) ----
inversion = {  # una vez, durante los 11 meses
 'Consultoría de implementación (1.800 h × $40.000)': 1800*40000,
 'Pasarela, integración y tokenización (incluido arriba)': 0,
 'Licencias año 1: PAM, ZTNA (80 cuentas × US$8/mes), KMS': 8*M + 80*8*12*USD + 3*M,
 'SOC externo 24/7 desde el mes 3 (9 meses × $3,5 M)': 9*3_500_000,
 'Capacitación (600 personas × $15.000)': 600*15000,
 'Legal: contratos de mandato, políticas, EIPD': 12*M,
 'Pentest y auditoría externa de cierre': 8*M + 15*M,
}
inversion = {k:v for k,v in inversion.items() if v}
sub_inv = sum(inversion.values()); contingencia = round(sub_inv*0.10); total_inv = sub_inv+contingencia
personas_anual = {'CISO (1 jornada, $4,5 M/mes)': 54*M, 'DPO (media jornada, $1,5 M/mes)': 18*M}
recurrente = {'SOC externo 24/7 (12 × $3,5 M)': 42*M, 'Licencias (PAM, ZTNA, KMS)': 8*M + 80*8*12*USD + 3*M,
              'Capacitación anual y simulacros': 6*M, 'Pentest anual': 8*M}
pers = sum(personas_anual.values()); rec = sum(recurrente.values())
costo_a1 = total_inv + pers; costo_a2 = rec + pers
# ---- Exposición y riesgo ----
multa = {'21.719 leve (5.000 UTM)':5000*UTM,'21.719 grave (10.000 UTM)':10000*UTM,'21.719 gravísima (20.000 UTM)':20000*UTM,
         '21.663 gravísima, servicio esencial (20.000 UTM)':20000*UTM,'21.663 gravísima, OIV (40.000 UTM)':40000*UTM}
ibm = 4.65*M*USD  # costo promedio filtración LatAm, IBM 2026
impacto_base = round(ibm/3)  # empresa mediana: un tercio del promedio regional (supuesto prudente)
imp_sin = impacto_base + 10000*UTM        # + multa grave probable
imp_con = round(impacto_base*0.72) + 5000*UTM  # -28% (IBM: 4,04 vs 5,64 con IA/automatización) + multa leve con atenuante
p_sin, p_con = 0.25, 0.08
ale_sin = p_sin*imp_sin; ale_con = p_con*imp_con; reduccion = ale_sin-ale_con
rosi1 = (reduccion-costo_a1)/costo_a1; rosi2=(reduccion-costo_a2)/costo_a2
# 3 años, tasa 10%
flujos=[reduccion-costo_a1, reduccion-costo_a2, reduccion-costo_a2]
van=sum(f/(1.1**(i+1)) for i,f in enumerate(flujos))
payback_meses = costo_a1/(reduccion/12)
f=lambda v: f"${v/M:,.1f} M".replace(',','X').replace('.',',').replace('X','.')
print('INVERSION'); [print(' ',k,f(v)) for k,v in inversion.items()]; print('  subtotal',f(sub_inv),'contingencia',f(contingencia),'TOTAL',f(total_inv))
print('PERSONAS/año',f(pers),' RECURRENTE',f(rec)); print('COSTO AÑO1',f(costo_a1),' AÑO2+',f(costo_a2))
print('MULTAS'); [print(' ',k,f(v)) for k,v in multa.items()]
print('IBM',f(ibm),'impacto_base',f(impacto_base),'imp_sin',f(imp_sin),'imp_con',f(imp_con))
print('ALE sin',f(ale_sin),'ALE con',f(ale_con),'reduccion',f(reduccion))
print('ROSI a1 %.0f%%  a2 %.0f%%'%(rosi1*100,rosi2*100),'VAN3',f(van),'payback meses %.1f'%payback_meses)
print('SENSIBILIDAD (p_con = 0,32 × p_sin)')
for p in (0.10,0.15,0.25,0.40):
    red=p*imp_sin-(0.32*p)*imp_con
    print(' p=%d%% reduccion %s ROSI a1 %.0f%% a2 %.0f%%'%(p*100,f(red),(red-costo_a1)/costo_a1*100,(red-costo_a2)/costo_a2*100))
pe1=costo_a1/(imp_sin-0.32*imp_con); pe2=costo_a2/(imp_sin-0.32*imp_con)
print('equilibrio año1 p=%.1f%%  año2 p=%.1f%%'%(pe1*100,pe2*100))
print('costo año1 vs multa gravisima: %.0f%%'%(costo_a1/(20000*UTM)*100))
