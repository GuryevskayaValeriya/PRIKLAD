function triggerRenderForSection(sectionId) {
    if (sectionId === 'sec-1-4') {
        const is2D = document.getElementById('dep-2d-container-view')?.style.display !== 'none';
        if (is2D) {
            renderDep2D();
        } else {
            renderDep3D();
        }
    } else if (sectionId === 'sec-1-5') {
        const is2D = document.getElementById('basis-2d-container-view')?.style.display !== 'none';
        if (is2D) {
            renderBasis2D();
        } else {
            renderOneHot3D();
        }
    } else if (sectionId === 'sec-1-3') {
        renderSpan3D(true);
    } else if (sectionId === 'sec-1-6') {
        renderRankCollapse3D(false);
    } else if (sectionId === 'sec-1-7') {
        const scaleMax = parseFloat(document.getElementById('slider-scale-max')?.value || 20);
        renderScaleInvariance(scaleMax);
        renderCosineCentering(false);
    } else if (sectionId === 'sec-1-8') {
        renderUnitBalls2D();
        renderUnitBalls3D(document.getElementById('select-3d-norm')?.value || 'L2');
        renderVoronoiMetrics(document.getElementById('select-voronoi-metric')?.value || 'l2');
        initOrRenderKnnDigitLab();
    } else if (sectionId === 'sec-1-9') {
        const regCond = parseFloat(document.getElementById('slider-reg-cond')?.value || 2.0);
        renderRegularizationContours(regCond);
        renderRegularizationPaths();
    } else if (sectionId === 'sec-1-10') {
        const dk = parseInt(document.getElementById('select-dk-attention')?.value || 64, 10);
        renderAttentionScaling(dk);
    } else if (sectionId === 'sec-3-10') {
        initOrRenderAttentionSimulator();
    } else if (sectionId === 'sec-seminar') {
        loadSeminarVariant(parseInt(document.getElementById('select-seminar-variant')?.value || 1, 10));
    } else if (sectionId === 'sec-lab') {
        loadLabVariant(parseInt(document.getElementById('lab-student-id')?.value || 1, 10));
    } else if (sectionId === 'sec-2-2') {
        const c1 = parseFloat(document.getElementById('slider-slau-c1')?.value || 0);
        const c2 = parseFloat(document.getElementById('slider-slau-c2')?.value || 0);
        renderSlau3D(c1, c2);
    } else if (sectionId === 'sec-2-4') {
        renderCanonicalOperators2D();
        updateLinearOperatorStand();
    } else if (sectionId === 'sec-2-5') {
        updateKernelImageStand();
    } else if (sectionId === 'sec-2-6') {
        renderGramSchmidt3D(currentGsStep !== undefined ? currentGsStep : 4);
        runCustomGramSchmidt();
    } else if (sectionId === 'sec-2-7') {
        const y1 = parseFloat(document.getElementById('slider-proj-y1')?.value || 2);
        const y2 = parseFloat(document.getElementById('slider-proj-y2')?.value || 3);
        const y3 = parseFloat(document.getElementById('slider-proj-y3')?.value || 4);
        renderOrthogonalProjection3D(y1, y2, y3);
    } else if (sectionId === 'sec-2-9') {
        const k = parseInt(document.getElementById('slider-cond-k')?.value || 7);
        renderConditionExperiment(k);
    } else if (sectionId === 'sec-2-seminar') {
        loadSeminar2Variant(parseInt(document.getElementById('select-seminar2-variant')?.value || 1));
    } else if (sectionId === 'sec-2-lab') {
        loadLab2Variant(parseInt(document.getElementById('lab2-student-id')?.value || 1));
    } else if (sectionId === 'sec-3-2') {
        renderEigenvalues2D(document.getElementById('select-eigen-preset')?.value || 'symm_positive', parseFloat(document.getElementById('slider-eigen-vec-angle')?.value || 30));
    } else if (sectionId === 'sec-3-4') {
        renderSpectralDecomposition2D(currentSpectralStep || 3);
    } else if (sectionId === 'sec-3-6') {
        renderSVDDecomposition2D(currentSvdStep || 3);
    } else if (sectionId === 'sec-3-7') {
        renderConditionSimulator();
    } else if (sectionId === 'sec-3-8') {
        const matrixView = document.getElementById('eckart-matrix-container-view');
        const isMatrixActive = matrixView && matrixView.style.display !== 'none';
        if (isMatrixActive) {
            renderEckartYoungCompression(parseInt(document.getElementById('slider-eckart-k')?.value || 2), document.getElementById('select-eckart-pattern')?.value || 'smooth_cross');
        } else {
            initOrRenderImageSvdLab();
        }
    } else if (sectionId === 'sec-3-11') {
        renderLoraCalculator();
    } else if (sectionId === 'sec-3-9') {
        renderPCAStepper(currentPcaStep || 5, parseFloat(document.getElementById('slider-pca-angle')?.value || 35), parseFloat(document.getElementById('slider-pca-noise')?.value || 0.3));
    } else if (sectionId === 'sec-3-seminar') {
        loadSeminar3Variant(parseInt(document.getElementById('select-seminar3-variant')?.value || 1));
    } else if (sectionId === 'sec-3-lab') {
        loadLab3Variant(parseInt(document.getElementById('lab3-student-id')?.value || 1));
    } else if (sectionId === 'sec-4-2') {
        renderEpsDeltaLab();
        renderEpsTrainer();
        renderLimitSurfaceLab();
    } else if (sectionId === 'sec-4-3') {
        renderDerivativeLab();
        renderTangentPlaneLab();
    } else if (sectionId === 'sec-4-4') {
        renderChainGraphLab();
        renderDerivConstructor();
    } else if (sectionId === 'sec-4-6') {
        renderOpt1dLab();
    } else if (sectionId === 'sec-4-7') {
        renderConvexityLab();
        renderConvexSurfaceLab();
    } else if (sectionId === 'sec-4-8') {
        renderActivationWhyLab();
        renderActivationCatalogLab();
    } else if (sectionId === 'sec-4-9') {
        renderVanishingGradientLab();
        renderVanishingSurfaceLab();
    } else if (sectionId === 'sec-4-10') {
        renderLossConvexityLab();
        renderLossSurfacesLab();
    } else if (sectionId === 'sec-4-seminar') {
        loadSeminar4Variant(parseInt(document.getElementById('select-seminar4-variant')?.value || 1));
    } else if (sectionId === 'sec-4-lab') {
        loadLab4Variant(parseInt(document.getElementById('lab4-student-id')?.value || 1));
    } else if (sectionId === 'sec-5-1') {
        renderModule5Landscape();
    } else if (sectionId === 'sec-5-2') {
        renderPartialSurface(
            parseFloat(document.getElementById('slider-partial-x')?.value || 0.8),
            parseFloat(document.getElementById('slider-partial-y')?.value || -0.6)
        );
    } else if (sectionId === 'sec-5-3') {
        renderGradientDirection(
            parseFloat(document.getElementById('slider-graddir-x')?.value || 0.9),
            parseFloat(document.getElementById('slider-graddir-y')?.value || 0.7),
            parseFloat(document.getElementById('slider-graddir-angle')?.value || 45)
        );
    } else if (sectionId === 'sec-5-4') {
        renderTaylorQuadratic(
            parseFloat(document.getElementById('slider-taylor-x')?.value || 0.7),
            parseFloat(document.getElementById('slider-taylor-y')?.value || -0.5)
        );
    } else if (sectionId === 'sec-5-5') {
        renderStationaryClassify(document.getElementById('select-stationary-case')?.value || 'min');
    } else if (sectionId === 'sec-5-6') {
        renderGDRace(
            parseInt(document.getElementById('slider-gd-kappa')?.value || 50),
            parseFloat(document.getElementById('slider-gd-lr')?.value || 0.9)
        );
        renderGradMethods(document.getElementById('select-grad-method')?.value || 'all');
        renderOptRace();
    } else if (sectionId === 'sec-5-7') {
        renderLagrangeCircle(parseFloat(document.getElementById('slider-lagrange-angle')?.value || 45));
        renderLagrangeProduct();
        renderLagrangeQuadratic();
        kktSyncControls();
        renderKKT();
    } else if (sectionId === 'sec-5-8') {
        renderSVMMargin(parseInt(document.getElementById('slider-svm-angle')?.value || 35));
        svmSyncControls();
        renderSVMSandbox();
    } else if (sectionId === 'sec-5-9') {
        renderLossQuadratic(
            parseFloat(document.getElementById('slider-lossh-x')?.value || -0.4),
            parseFloat(document.getElementById('slider-lossh-y')?.value || 0.6)
        );
    } else if (sectionId === 'sec-5-seminar') {
        loadSeminar5Variant(parseInt(document.getElementById('select-seminar5-variant')?.value || 1));
    } else if (sectionId === 'sec-5-lab') {
        runLab5Experiment(parseInt(document.getElementById('lab5-student-id')?.value || 1));
    } else if (sectionId === 'sec-6-1') {
        renderM6Cost(parseInt(document.getElementById('slider-m6-cost-n')?.value || 3));
    } else if (sectionId === 'sec-6-2') {
        renderM6Shape(
            parseInt(document.getElementById('slider-m6-shape-m')?.value || 3),
            parseInt(document.getElementById('slider-m6-shape-n')?.value || 4),
            document.getElementById('chk-m6-shape-transpose')?.checked || false
        );
    } else if (sectionId === 'sec-6-3') {
        renderM6Forms(
            document.getElementById('select-m6-forms')?.value || 'quadratic',
            parseFloat(document.getElementById('slider-m6-forms-x')?.value || 0.6),
            parseFloat(document.getElementById('slider-m6-forms-y')?.value || -0.5)
        );
    } else if (sectionId === 'sec-6-4') {
        renderM6LinearLayer(
            parseFloat(document.getElementById('slider-m6-linear-lr')?.value || 0.08),
            parseInt(document.getElementById('slider-m6-linear-steps')?.value || 18)
        );
    } else if (sectionId === 'sec-6-5') {
        renderM6Chain(parseFloat(document.getElementById('slider-m6-chain-theta')?.value || 35));
    } else if (sectionId === 'sec-6-6') {
        renderM6Graph(
            parseFloat(document.getElementById('slider-m6-graph-w')?.value || 1.5),
            parseFloat(document.getElementById('slider-m6-graph-x')?.value || 1.0),
            parseFloat(document.getElementById('slider-m6-graph-b')?.value || -0.5),
            parseFloat(document.getElementById('slider-m6-graph-y')?.value || 0.8)
        );
    } else if (sectionId === 'sec-6-7') {
        renderM6Modes(
            parseInt(document.getElementById('slider-m6-modes-n')?.value || 6),
            parseInt(document.getElementById('slider-m6-modes-m')?.value || 1)
        );
        autoGradActivate();
    } else if (sectionId === 'sec-6-8') {
        renderM6Backprop(
            parseFloat(document.getElementById('slider-m6-backprop-w1')?.value || 0.8),
            parseFloat(document.getElementById('slider-m6-backprop-w2')?.value || 1.2),
            parseFloat(document.getElementById('slider-m6-backprop-x')?.value || 1.0),
            parseFloat(document.getElementById('slider-m6-backprop-y')?.value || 0.7)
        );
        nnActivate();
    } else if (sectionId === 'sec-6-9') {
        renderM6Softmax(
            parseFloat(document.getElementById('slider-m6-softmax-z1')?.value || 1.0),
            parseFloat(document.getElementById('slider-m6-softmax-z2')?.value || 2.0),
            parseInt(document.getElementById('select-m6-softmax-class')?.value || 1)
        );
    } else if (sectionId === 'sec-6-10') {
        renderM6Convex(
            document.getElementById('select-m6-convex-fn')?.value || 'convex',
            parseFloat(document.getElementById('slider-m6-convex-t')?.value || 0.5)
        );
    } else if (sectionId === 'sec-6-11') {
        renderM6Nonconvex(
            parseFloat(document.getElementById('slider-m6-nonconvex-u')?.value || 1.4),
            parseFloat(document.getElementById('slider-m6-nonconvex-v')?.value || 0.6)
        );
    } else if (sectionId === 'sec-6-seminar') {
        loadSeminar6Variant(parseInt(document.getElementById('select-seminar6-variant')?.value || 1));
    } else if (sectionId === 'sec-6-lab') {
        runLab6Experiment(parseInt(document.getElementById('lab6-student-id')?.value || 1));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setupMobileNav();
    setupNavigation();
    TTSController.init();

    initModule1Controls();

    // Аккордеоны
    document.querySelectorAll('.accordion-header').forEach(hdr => {
        hdr.addEventListener('click', () => {
            hdr.parentElement.classList.toggle('open');
        });
    });

    // Табы в лабораторной
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const paneId = btn.getAttribute('data-tab');
            const targetPane = document.getElementById(paneId);
            if (targetPane) {
                setTimeout(() => safeRenderMath(targetPane), 50);
            }
            const tabGroup = btn.parentElement;
            tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const targetPaneId = btn.getAttribute('data-tab');
            const parentSection = btn.closest('.content-section');
            parentSection.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            const pane = document.getElementById(targetPaneId);
            if (pane) pane.classList.add('active');
        });
    });

    safeRenderMath(document.body);
    renderModule1Defaults();
    initModule2Controls();
    initModule3Controls();
    initModule4Controls();
    initModule5Controls();
    initModule6Controls();
});
