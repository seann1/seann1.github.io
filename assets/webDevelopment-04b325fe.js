import"./modulepreload-polyfill-3cfb730f.js";class r extends HTMLElement{constructor(){super();const e=this.getAttribute("name"),t=this.getAttribute("link"),i=this.getAttribute("image"),s=this.getAttribute("imageAlt"),a=this.getAttribute("description"),l=this.getAttribute("githubLink"),o=this.innerHTML;this.innerHTML="";const n=document.createElement("template");n.innerHTML=`
            <div class="portfolio-container transition3">
                <div class="portfolio-left">
                    <div class="inner">
                        <p class="subtitle">
                            <a
                                href="${t}"
                                target="_blank"
                                >${e}</a
                            >
                        </p>
                        <div class="featured-title">
                            <a
                                href=${t}
                                target="_blank"
                            >${a}</a>
                        </div>
                        <div class="featured-desc-bottom">
                            ${o}
                        </div>
                        <div class="github-repo-container">
                            <a
                                href="${l}"
                                target="_blank"
                                class="github-link"
                                ><img
                                    src="/images/github.svg"
                                    class="github-repo"
                                    alt="Github"
                                /><span class="view-on-github"
                                    >View On Github</span
                                ></a
                            >
                        </div>
                    </div>
                </div>
                <a href="${t}" target="_blank"
                    ><img
                        src="${i}"
                        alt=${s}
                /></a>
            </div>
            `,this.appendChild(n.content.cloneNode(!0))}connectedCallback(){}disconnectedCallback(){}attributeChangedCallback(e,t,i){}static get observedAttributes(){return[]}}customElements.define("portfolio-item",r);
