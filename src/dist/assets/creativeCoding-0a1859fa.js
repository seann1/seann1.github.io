import"./modulepreload-polyfill-3cfb730f.js";class a extends HTMLElement{constructor(){super();const e=this.getAttribute("name"),t=this.getAttribute("link"),i=this.getAttribute("image");this.getAttribute("imageAlt");const n=this.attachShadow({mode:"open"});this.innerHTML,n.innerHTML=`
            <style>
            a,
            a:hover,
            a:visited,
            a:active {
                color: inherit;
                text-decoration: none;
            }
            
            .experiment {
                background-position: center;
                background-repeat: no-repeat;
                background-image: url(${i});
                font-weight: bold;
                margin: 0.2rem;
                width: 300px;
                height: 300px;
                z-index: 10;
                display: flex;
                justify-content: flex-start;
                align-items: flex-end;
                div {
                    background-color: var(--main-color, #ececec);
                    padding: 2px 6px;
                    color: var(--secondary-color, #262626);
                }
            }

            @media (max-width: 900px) {
                .experiment {
                    height: 150px;
                }
            }
            </style>
            <a
                href="${t}"
                target="_blank"
            >
                <div class="experiment">
                    <div>
                        ${e}
                    </div>
                </div>
            </a>`}connectedCallback(){}disconnectedCallback(){}attributeChangedCallback(e,t,i){}static get observedAttributes(){return[]}}customElements.define("experiment-item",a);
