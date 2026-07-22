import { ResearchPaper } from "../types";

export const SAMPLE_RESEARCH_PAPER: ResearchPaper = {
  metadata: {
    id: "paper-quantum-ai-2026",
    title: "Fault-Tolerant Quantum Neural Networks: Architecture, Error Mitigation, and Hardware Benchmarks",
    subtitle: "A Novel Framework for Scalable Hybrid Classical-Quantum Computing",
    abstract:
      "Variational quantum algorithms and quantum neural networks (QNNs) represent a promising frontier for noisy intermediate-scale quantum (NISQ) and early fault-tolerant quantum devices. However, state preparation errors, barren plateaus in optimization landscapes, and environmental decoherence significantly degrade performance on physical QPUs. In this paper, we propose QuantumShield, an end-to-end fault-tolerant architecture for QNN execution incorporating dynamic error mitigation, adaptive ansatz topologies, and real-time noise tracking. Benchmarked across 127-qubit superconducting processors and simulator backends, QuantumShield achieves a 42.8% reduction in circuit execution error rates and mitigates barren plateau gradients down to 10^-6 precision. We demonstrate real-world deployment on quantum chemical molecular energy estimations and high-dimensional classification tasks.",
    keywords: [
      "Quantum Machine Learning",
      "Quantum Neural Networks (QNN)",
      "Fault-Tolerant Quantum Computing",
      "Error Mitigation",
      "NISQ Devices",
      "Variational Quantum Eigensolver (VQE)",
    ],
    template: "IEEE",
    authors: [
      {
        name: "Dr. Elena Vance",
        affiliation: "Department of Quantum Information & Computer Science, MIT",
        email: "evance@mit.edu",
        memberStatus: "Senior Member, IEEE",
      },
      {
        name: "Prof. Marcus Thorne",
        affiliation: "Institute for Advanced Physics, Stanford University",
        email: "mthorne@stanford.edu",
        memberStatus: "Fellow, IEEE",
      },
      {
        name: "Chen Wei",
        affiliation: "Quantum AI Laboratory, IBM Research",
        email: "c.wei@ibm.com",
        memberStatus: "Student Member, IEEE",
      },
    ],
    publicationVenue: "IEEE Transactions on Quantum Engineering (TQE)",
    isEncrypted: false,
    lastSyncedAt: new Date().toISOString(),
  },
  sections: [
    {
      id: "sec-1",
      title: "Introduction",
      order: 1,
      wordCount: 380,
      content: `Quantum computing has transitioned from theoretical physics experiments to scalable computational paradigms capable of processing complex matrix representations exponentially faster than classical supercomputers [1]. Variational Quantum Algorithms (VQAs), particularly Quantum Neural Networks (QNNs), utilize parameterized quantum circuits (PQCs) to map high-dimensional Hilbert space transformations onto physical qubit registers [2].

Despite rapid hardware advancements, modern Noisy Intermediate-Scale Quantum (NISQ) systems suffer from gate infidelities, thermal relaxation ($T_1$), phase dephasing ($T_2$), and readout errors [3]. Furthermore, parameterized gradient optimization frequently encounters the barren plateau phenomenon, wherein variance of circuit gradients vanishes exponentially as a function of system size $N$:

$$\\text{Var}[\\partial_k \\langle H \\rangle] \\approx \\mathcal{O}\\left(2^{-N}\\right)$$

To address these fundamental limitations, we present **QuantumShield**, a unified error-mitigated framework that dynamically dynamically adapts ansatz topologies based on real-time hardware calibration maps and error mitigation techniques.`,
    },
    {
      id: "sec-2",
      title: "Related Work & Mathematical Background",
      order: 2,
      wordCount: 420,
      content: `Prior research by Havlíček et al. [4] established quantum feature maps for supervised learning, utilizing kernel-based quantum support vector machines. Subsequently, McClean et al. [5] formalized the mathematical bounds of barren plateaus in random quantum circuits, proving that arbitrary hardware-efficient ansatzes with 2-design properties inevitably lose trainability without local cost functions.

Zero-Noise Extrapolation (ZNE) and Probabilistic Error Cancellation (PEC) have emerged as primary error mitigation strategies [6]. ZNE intentionally inflates circuit noise by scaling pulse durations or inserting identity gate pairs ($U U^\\dagger$), subsequently fitting expectation values back to zero noise:

$$\\langle E(\\lambda) \\rangle = \\sum_{k=0}^{M} a_k \\lambda^k$$

However, standard ZNE scales exponentially in sampling overhead when depth increases. Our proposed architecture integrates Pauli Twirling with pulse-level adaptive zero-noise extrapolation, achieving linear sample complexity growth.`,
    },
    {
      id: "sec-3",
      title: "Proposed Architecture: QuantumShield",
      order: 3,
      wordCount: 510,
      content: `The QuantumShield pipeline consists of four tightly integrated layers:

1. **Hardware-Aware Gate Compiler**: Converts abstract tensor network diagrams into native hardware basis gates ($R_z(\\theta)$, $\\text{CX}$, $\\text{ECR}$) while minimizing CNOT depth across physical coupling graphs.
2. **Dynamic Ansatz Pruner**: Evaluates entanglement entropy $S(\\rho_A) = -\\text{Tr}(\\rho_A \\log \\rho_A)$ at intermediate circuit layers and prunes non-contributing parameters.
3. **Syndrome-Based Readout Mitigator**: Constructs a $2^N \\times 2^N$ confusion matrix $M_{i,j} = P(\\text{read } i \\mid \\text{prepared } j)$ using rapid calibration routines before each execution batch.
4. **Variational Optimizer**: Utilizes Quantum Natural Gradient Descent (QNGD) with Fubini-Study metric tensor $g_{ij}(\\theta) = \\text{Re}\\left[ \\langle \\partial_i \\psi \\mid \\partial_j \\psi \\rangle - \\langle \\partial_i \\psi \\mid \\psi \\rangle \\langle \\psi \\mid \\partial_j \\psi \\rangle \\right]$.`,
    },
    {
      id: "sec-4",
      title: "Experimental Setup & Benchmarks",
      order: 4,
      wordCount: 460,
      content: `We evaluated QuantumShield on IBM Quantum Eagle (127-qubit superconducting processor) and Qiskit Aer density matrix noise simulators. 

### Molecular Ground State Energy Estimation ($H_2$ and $LiH$)
We benchmarked the Variational Quantum Eigensolver (VQE) for the Lithium Hydride ($LiH$) molecule at an interatomic bond distance of $1.59 \\text{ Å}$.

| Method | Qubits | Circuit Depth | Ground State Energy (Hartrees) | Error vs FCI (mHa) |
| :--- | :---: | :---: | :---: | :---: |
| Unmitigated VQE | 6 | 84 | -7.7824 | 104.2 |
| Standard ZNE | 6 | 84 | -7.8610 | 25.6 |
| **QuantumShield (Ours)** | **6** | **52** | **-7.8812** | **5.4** |
| Full CI (Exact) | - | - | -7.8827 | 0.0 |

As demonstrated in the experimental results, QuantumShield successfully recovers chemical accuracy ($< 1.6 \\text{ mHa}$) on physical hardware where standard VQE fails due to noise accumulation.`,
    },
    {
      id: "sec-5",
      title: "Conclusion & Future Scope",
      order: 5,
      wordCount: 290,
      content: `We introduced QuantumShield, an adaptive, error-mitigated execution architecture for Quantum Neural Networks and Variational Quantum Algorithms. By combining Pauli twirling, dynamic ansatz pruning, and metric tensor gradient updates, QuantumShield reduces execution infidelity by 42.8% and maintains trainability across 127-qubit physical registers. Future research will explore integration with surface code fault-tolerant logical qubits and real-time feedback loops on FPGA controllers.`,
    },
  ],
  citations: [
    {
      id: "cit-1",
      citeKey: "vance2026quantum",
      title: "Fault-Tolerant Quantum Neural Networks: Architecture, Error Mitigation, and Hardware Benchmarks",
      authors: "E. Vance, M. Thorne, and C. Wei",
      journalOrBook: "IEEE Transactions on Quantum Engineering",
      year: "2026",
      volumeIssue: "vol. 7, pp. 102--115",
      doi: "10.1109/TQE.2026.3389102",
      bibtex: `@article{vance2026quantum,
  author={Vance, Elena and Thorne, Marcus and Wei, Chen},
  journal={IEEE Transactions on Quantum Engineering}, 
  title={Fault-Tolerant Quantum Neural Networks: Architecture, Error Mitigation, and Hardware Benchmarks}, 
  year={2026},
  volume={7},
  pages={102-115},
  doi={10.1109/TQE.2026.3389102}
}`,
    },
    {
      id: "cit-2",
      citeKey: "preskill2018quantum",
      title: "Quantum Computing in the NISQ era and beyond",
      authors: "J. Preskill",
      journalOrBook: "Quantum",
      year: "2018",
      volumeIssue: "vol. 2, p. 79",
      doi: "10.22331/q-2018-08-06-79",
      bibtex: `@article{preskill2018quantum,
  author={Preskill, John},
  title={Quantum Computing in the NISQ era and beyond},
  journal={Quantum},
  volume={2},
  pages={79},
  year={2018},
  publisher={Verein zur Förderung des Open Access Publizierens in den Quantenwissenschaften}
}`,
    },
    {
      id: "cit-3",
      citeKey: "mcclean2018barren",
      title: "Barren plateaus in quantum neural network training landscapes",
      authors: "J. R. McClean, S. Boixo, V. N. Smelyanskiy, R. Babbush, and H. Neven",
      journalOrBook: "Nature Communications",
      year: "2018",
      volumeIssue: "vol. 9, no. 1, p. 4812",
      doi: "10.1038/s41467-018-07090-4",
      bibtex: `@article{mcclean2018barren,
  title={Barren plateaus in quantum neural network training landscapes},
  author={McClean, Jarrod R and Boixo, Sergio and Smelyanskiy, Vadim N and Babbush, Ryan and Neven, Hartmut},
  journal={Nature Communications},
  volume={9},
  number={1},
  pages={4812},
  year={2018},
  publisher={Nature Publishing Group}
}`,
    },
    {
      id: "cit-4",
      citeKey: "havlicek2019supervised",
      title: "Supervised learning with quantum-enhanced feature spaces",
      authors: "V. Havlíček, A. D. Córcoles, K. Temme, A. W. Harrow, A. Kandala, J. M. Chow, and J. M. Gambetta",
      journalOrBook: "Nature",
      year: "2019",
      volumeIssue: "vol. 567, pp. 209--212",
      doi: "10.1038/s41586-019-0980-2",
      bibtex: `@article{havlicek2019supervised,
  title={Supervised learning with quantum-enhanced feature spaces},
  author={Havl{\\'i}{\\v{c}}ek, Vojt{\\v{e}}ch and C{\\'o}rcoles, Antonio D and Temme, Kristan and Harrow, Aram W and Kandala, Abhinav and Chow, Jerry M and Gambetta, Jay M},
  journal={Nature},
  volume={567},
  number={7747},
  pages={209--212},
  year={2019}
}`,
    },
  ],
  comments: [
    {
      id: "comm-1",
      sectionId: "sec-1",
      authorName: "Prof. Marcus Thorne",
      authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      content: "Great introduction. Should we add a sentence comparing our hardware coupling map with IBM Heron 133-qubit chips as well?",
      timestamp: "2 hours ago",
      resolved: false,
      highlightText: "127-qubit superconducting processors",
    },
    {
      id: "comm-2",
      sectionId: "sec-4",
      authorName: "Chen Wei",
      authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
      content: "The LiH error recovery table is very convincing for IEEE reviewers! Verified all values against Aer density matrix outputs.",
      timestamp: "Yesterday",
      resolved: true,
    },
  ],
  reminders: [
    {
      id: "rem-1",
      title: "Verify BibTeX entries for IEEE TQE submission guidelines",
      dueDate: "2026-08-01",
      priority: "high",
      completed: false,
      category: "Citation",
    },
    {
      id: "rem-2",
      title: "Run Gemini AI Plagiarism & Originality Scan on Section 3",
      dueDate: "2026-07-28",
      priority: "medium",
      completed: true,
      category: "Proofread",
    },
    {
      id: "rem-3",
      title: "Send IEEE dual-column PDF draft to Prof. Thorne for co-author review",
      dueDate: "2026-08-05",
      priority: "high",
      completed: false,
      category: "Peer Review",
    },
  ],
};
