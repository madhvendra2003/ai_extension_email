console.log("Email Writer Ext- content Script loaded");

function getEmailContent(){
    const selectors = [
        '.h7',
        '.a3s.aiL',
        'gmail_quote',
        '[role = "presentation"]'
    ];
    for (const selector of selectors) {
        const content = document.querySelector(selector);
        if(content){
            return content.innerText.trim();
        }
        return '';
    }
}

function creatingAIButton(){
    const button = document.createElement('div');
    button.className = 'T-I-J-J5-Ji aoO v7 T-I-atl L3';
    button.style.marginRight = '8px';
    button.innerHTML = 'AI Reply';
    button.setAttribute('role', 'button');
    button.setAttribute('data-tooltip', 'Generate AI Reply');
    return button;
}

function findComposeToolbar(){
    const selectors = [
        '.btC',
        '.aDh',
        '[role = "toolbar"]',
        '.gU.Up'
    ];
    for (const selector of selectors) {
        const toolbar = document.querySelector(selector);
        if(toolbar){
            return toolbar;
        }
        return null;
    }
}

function injectButton() {
    const existingButton = document.querySelector('.ai-reply-button');
    if(existingButton) existingButton.remove();

    const toolbar = findComposeToolbar();
    if(!toolbar){
        console.log("Toolbar not found");
        return;
    }
    console.log("Toolbar Found, creating button");
    
    const button = creatingAIButton();
    button.classList.add('.ai-reply-button');
    button.addEventListener('click', async() =>{
        try {
            button.innerHTML = 'Generating...';
            button.disabled = true;

            const emailContent = getEmailContent();
            const API_BASE_URL = "https://ai-assistance-2-2.onrender.com";
            const response = await fetch(`${API_BASE_URL}/api/email/generate`, {
                method: 'POST',
                headers: {
                    'content-Type': 'application/json',
                },
                body: JSON.stringify({
                    emailContent: emailContent,
                    tone:"professional"
                })   
            });

            if(!response.ok){
                throw new Error("Api request failed");
                
            }

            const generatedReply =  await response.text();
            const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');
            
            if(composeBox){
                composeBox.focus();
                document.execCommand('insertText', false, generatedReply);
            }else{
                console.error("ComposeBox was not found");
                
            }

        } catch (error) {
            console.error(error);
            
            alert("Failed to generate the reply");
        }finally{
            button.innerHTML = 'AI Reply';
            button.disabled = false;
        }
    } );

    toolbar.insertBefore(button, toolbar.firstChild);

}

const observer = new MutationObserver((mutations) => {
    for(const mutation of mutations){
        const addedNodes = Array.from(mutation.addedNodes);
        const hasComposedElements = addedNodes.some(node => 
            node.nodeType === Node.ELEMENT_NODE &&
            (node.matches('.aDh, .btC, [role="dialog"]')|| node.querySelector('.aDh, .btC, [role="dialog"]'))
        );

        if(hasComposedElements){
            console.log("Compose Window Detected");
            setTimeout(injectButton, 500);
        }
    }
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});