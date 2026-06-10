import { Icon } from '../lib/icons';
import { useI18n } from '../i18n/I18nProvider';
import { LanguageSelect } from './ui/LanguageSelect';

const navigation = [
        { id: 'home', labelKey: 'nav.home', icon: 'home' },
        { id: 'extensions', labelKey: 'nav.extensions', icon: 'code' },
        { id: 'folders', labelKey: 'nav.folders', icon: 'folder' },
        { id: 'iconPackages', labelKey: 'nav.iconPackages', icon: 'download' },
        { id: 'maintenance', labelKey: 'nav.maintenance', icon: 'wrench' },
        { id: 'journal', labelKey: 'nav.journal', icon: 'file' },
];

const footerNavigation = [
        { id: 'settings', labelKey: 'nav.settings', icon: 'settings' },
        { id: 'about', labelKey: 'nav.about', icon: 'info' },
];

/*
Coquille globale : la sidebar reste fixe pendant que la page active change.
@param {{activeView:string, setActiveView:Function, children:React.ReactNode}} props Etat de navigation.
@returns {JSX.Element} Layout applicatif.
*/
export function Layout({ activeView, setActiveView, children }) {
        const { t } = useI18n();

        return (
                <div className='app-shell'>
                        <aside className='sidebar' aria-label='Navigation principale'>
                                <div className='brand'>
                                        <div className='brand-mark' aria-hidden='true' />
                                        <span>IconBridge</span>
                                </div>

                                <nav className='nav-list'>
                                        {navigation.map((item) => (
                                                <button
                                                        className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                                                        key={item.id}
                                                        type='button'
                                                        onClick={() => setActiveView(item.id)}
                                                >
                                                        <Icon name={item.icon} />
                                                        {t(item.labelKey)}
                                                </button>
                                        ))}
                                </nav>

                                <div className='sidebar-footer'>
                                        <LanguageSelect />
                                        {footerNavigation.map((item) => (
                                                <button
                                                        className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                                                        key={item.id}
                                                        type='button'
                                                        onClick={() => setActiveView(item.id)}
                                                >
                                                        <Icon name={item.icon} />
                                                        {t(item.labelKey)}
                                                </button>
                                        ))}
                                        <span className='version'>{t('common.version')}</span>
                                </div>
                        </aside>

                        <main className='workspace' aria-live='polite'>
                                {children}
                        </main>
                </div>
        );
}
