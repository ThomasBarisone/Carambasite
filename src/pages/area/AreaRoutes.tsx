import { Route, Routes } from 'react-router-dom'
import { useAuth } from '../../lib/app'
import { AreaLayout, Guard } from './AreaLayout'
import Dashboard from './Dashboard'
import MieOre from './MieOre'
import Tesserino from './Tesserino'
import Bacheca from './Bacheca'
import Rubrica from './Rubrica'
import Calcolatore from './Calcolatore'
import Verbali from './Verbali'
import Documenti from './Documenti'
import SezionePage from './Sezione'
import Personale from './Personale'
import Candidature from './Candidature'
import PrenotazioniAdmin from './PrenotazioniAdmin'
import RicercatiAdmin from './RicercatiAdmin'
import ListiniAdmin from './ListiniAdmin'
import ComunicatiAdmin from './ComunicatiAdmin'
import SitoAdmin from './SitoAdmin'
import FormazioneAdmin from './FormazioneAdmin'
import Gradi from '../admin/Gradi'
import Unita from '../admin/Unita'
import Sezioni from '../admin/Sezioni'
import Impostazioni from '../admin/Impostazioni'
import Registro from '../admin/Registro'
import Statistiche from '../admin/Statistiche'
import NotFound from '../public/NotFound'

export default function AreaRoutes() {
  const { perms } = useAuth()
  return (
    <Routes>
      <Route element={<AreaLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="servizio" element={<MieOre />} />
        <Route path="tesserino" element={<Guard allow={perms.tesserino}><Tesserino /></Guard>} />
        <Route path="bacheca" element={<Bacheca />} />
        <Route path="rubrica" element={<Rubrica />} />
        <Route path="calcolatore" element={<Calcolatore />} />
        <Route path="verbali" element={<Verbali />} />
        <Route path="documenti" element={<Documenti />} />
        <Route path="sezione/:slug" element={<SezionePage />} />
        <Route path="personale" element={<Guard allow={perms.personale}><Personale /></Guard>} />
        <Route path="candidature" element={<Guard allow={perms.candidature}><Candidature /></Guard>} />
        <Route path="prenotazioni" element={<Guard allow={perms.prenotazioni}><PrenotazioniAdmin /></Guard>} />
        <Route path="ricercati" element={<Guard allow={perms.ricercati}><RicercatiAdmin /></Guard>} />
        <Route path="listini" element={<Guard allow={perms.contenuti}><ListiniAdmin /></Guard>} />
        <Route path="comunicati" element={<Guard allow={perms.contenuti}><ComunicatiAdmin /></Guard>} />
        <Route path="sito" element={<Guard allow={perms.contenuti}><SitoAdmin /></Guard>} />
        <Route path="formazione" element={<Guard allow={perms.contenuti}><FormazioneAdmin /></Guard>} />
        <Route path="admin/gradi" element={<Guard allow={perms.admin}><Gradi /></Guard>} />
        <Route path="admin/unita" element={<Guard allow={perms.admin}><Unita /></Guard>} />
        <Route path="admin/sezioni" element={<Guard allow={perms.admin}><Sezioni /></Guard>} />
        <Route path="admin/impostazioni" element={<Guard allow={perms.admin}><Impostazioni /></Guard>} />
        <Route path="admin/registro" element={<Guard allow={perms.admin}><Registro /></Guard>} />
        <Route path="admin/statistiche" element={<Guard allow={perms.admin}><Statistiche /></Guard>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
