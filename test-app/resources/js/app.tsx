import '../css/app.css';
import '../css/dashboard.css';
import '../css/content.css';
import { createInertiaApp } from '@inertiajs/react';

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F53003',
    },
});
