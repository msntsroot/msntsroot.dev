import { createApp } from 'vue'
import App from './App.vue'
import { installCursors } from './cursors'
import { drag } from './drag'
import './style.css'

installCursors()
createApp(App).directive('drag', drag).mount('#app')
